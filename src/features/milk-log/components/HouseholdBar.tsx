import type { Household } from "../../../types";

type HouseholdBarProps = {
  households: Household[];
  activeHouseholdId: string | null;
  householdLoading: boolean;
  cloudStatus: string;
  onHouseholdChange: (id: string) => void;
  onAddHousehold: () => void;
  onSignOut: () => void;
};

export function HouseholdBar({
  households,
  activeHouseholdId,
  householdLoading,
  cloudStatus,
  onHouseholdChange,
  onAddHousehold,
  onSignOut,
}: HouseholdBarProps) {
  return (
    <section className="household-bar panel">
      <div className="household-select-wrap">
        <div className="household-avatar" aria-hidden="true">
          ⌂
        </div>
        <label className="field household-field">
          <span>TRACKING HOUSEHOLD</span>
          <select
            value={activeHouseholdId ?? ""}
            disabled={householdLoading || households.length === 0}
            onChange={(event) => onHouseholdChange(event.target.value)}
          >
            {households.length === 0 ? (
              <option value="">Loading households…</option>
            ) : (
              households.map((house) => (
                <option key={house.id} value={house.id}>
                  {house.name}
                </option>
              ))
            )}
          </select>
        </label>
      </div>
      <div className="household-actions">
        <span className="cloud-status">
          <span className="status-dot" />
          {cloudStatus}
        </span>
        <button
          className="button button-outline compact-button"
          type="button"
          onClick={onAddHousehold}
          disabled={!activeHouseholdId}
        >
          + Add house
        </button>
        <button
          className="button button-quiet compact-button signout-button"
          type="button"
          onClick={onSignOut}
        >
          Sign out
        </button>
      </div>
    </section>
  );
}
