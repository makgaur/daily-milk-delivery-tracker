-- MilkLog: allow Cow, Buffalo and Goat entries on the same household/date.
-- Existing rows are migrated to Buffalo by the column default.

ALTER TABLE public.milk_entries
  ADD COLUMN IF NOT EXISTS milk_type text NOT NULL DEFAULT 'buffalo';

ALTER TABLE public.milk_settings
  ADD COLUMN IF NOT EXISTS cow_rate numeric NOT NULL DEFAULT 85,
  ADD COLUMN IF NOT EXISTS buffalo_rate numeric NOT NULL DEFAULT 85,
  ADD COLUMN IF NOT EXISTS goat_rate numeric NOT NULL DEFAULT 85;

-- Keep the previous single-rate setting as the Buffalo rate.
UPDATE public.milk_settings
SET buffalo_rate = rate
WHERE rate IS NOT NULL;

-- Remove the old household/date uniqueness constraint (if present).
DO $$
DECLARE constraint_name text;
BEGIN
  FOR constraint_name IN
    SELECT c.conname
    FROM pg_constraint c
    WHERE c.conrelid = 'public.milk_entries'::regclass
      AND c.contype = 'u'
      AND (
        SELECT array_agg(a.attname ORDER BY a.attname)
        FROM unnest(c.conkey) AS k(attnum)
        JOIN pg_attribute a
          ON a.attrelid = c.conrelid AND a.attnum = k.attnum
      ) = ARRAY['delivery_date', 'household_id']::name[]
  LOOP
    EXECUTE format('ALTER TABLE public.milk_entries DROP CONSTRAINT %I', constraint_name);
  END LOOP;
END $$;

-- Also handle a standalone unique index with the old key, if the schema used one.
DO $$
DECLARE index_name text;
BEGIN
  FOR index_name IN
    SELECT i.indexrelid::regclass::text
    FROM pg_index i
    WHERE i.indrelid = 'public.milk_entries'::regclass
      AND i.indisunique
      AND NOT i.indisprimary
      AND NOT EXISTS (SELECT 1 FROM pg_constraint c WHERE c.conindid = i.indexrelid)
      AND (
        SELECT array_agg(a.attname ORDER BY a.attname)
        FROM unnest(i.indkey::smallint[]) WITH ORDINALITY AS k(attnum, ord)
        JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = k.attnum
        WHERE k.ord <= i.indnkeyatts
      ) = ARRAY['delivery_date', 'household_id']::name[]
  LOOP
    EXECUTE format('DROP INDEX IF EXISTS %s', index_name);
  END LOOP;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS milk_entries_household_date_type_uidx
  ON public.milk_entries (household_id, delivery_date, milk_type);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.milk_entries'::regclass
      AND conname = 'milk_entries_milk_type_check'
  ) THEN
    ALTER TABLE public.milk_entries
      ADD CONSTRAINT milk_entries_milk_type_check
      CHECK (milk_type IN ('cow', 'buffalo', 'goat'));
  END IF;
END $$;
