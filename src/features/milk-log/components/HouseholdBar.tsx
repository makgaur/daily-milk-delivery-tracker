import { useState, type FormEvent } from "react";
import { Check, Home, Plus, X } from "lucide-react";
import { Button } from "@/components/motion/button/base";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/motion/select";
import type { Household } from "../../../types";

type HouseholdBarProps = {
  households: Household[];
  activeHouseholdId: string | null;
  householdLoading: boolean;
  onHouseholdChange: (id: string) => void;
  onAddHousehold: (name: string) => Promise<boolean>;
  onSignOut: () => void;
};

export function HouseholdBar({
  households,
  activeHouseholdId,
  householdLoading,
  onHouseholdChange,
  onAddHousehold,
  onSignOut,
}: HouseholdBarProps) {
  const [addingHousehold, setAddingHousehold] = useState(false);
  const [newHouseholdName, setNewHouseholdName] = useState("");
  const [isSavingHousehold, setIsSavingHousehold] = useState(false);
  const activeHousehold = households.find(
    (household) => household.id === activeHouseholdId,
  );

  async function submitNewHousehold(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newHouseholdName.trim();
    if (!name || isSavingHousehold) return;
    setIsSavingHousehold(true);
    try {
      if (await onAddHousehold(name)) {
        setNewHouseholdName("");
        setAddingHousehold(false);
      }
    } finally {
      setIsSavingHousehold(false);
    }
  }

  return (
    <div className="household-bar">
      <div className="household-field">
        <span className="eyebrow">TRACKING HOUSEHOLD</span>
        <Select
          value={activeHouseholdId ?? ""}
          disabled={householdLoading || households.length === 0}
          onValueChange={onHouseholdChange}
        >
          <SelectTrigger
            className="household-select"
            aria-label="Choose a household"
          >
            <Home aria-hidden="true" size={16} />
            <SelectValue
              placeholder={
                householdLoading ? "Loading household…" : "Select household"
              }
            />
          </SelectTrigger>
          <SelectContent>
            {households.map((household) => (
              <SelectItem key={household.id} value={household.id}>
                {household.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {activeHousehold && (
          <span className="household-caption">
            Shared household records
          </span>
        )}
      </div>
      {addingHousehold ? (
        <form className="household-add-form" onSubmit={submitNewHousehold}>
          <label className="eyebrow" htmlFor="new-household-name">
            NEW HOUSEHOLD
          </label>
          <input
            id="new-household-name"
            autoFocus
            maxLength={60}
            required
            value={newHouseholdName}
            placeholder="e.g. Lakeview home"
            onChange={(event) => setNewHouseholdName(event.target.value)}
          />
          <div className="household-add-actions">
            <Button
              className="sidebar-action"
              size="sm"
              type="submit"
              disabled={isSavingHousehold}
            >
              <Check aria-hidden="true" size={15} />
              {isSavingHousehold ? "Creating…" : "Create"}
            </Button>
            <Button
              className="sidebar-cancel"
              variant="ghost"
              size="sm"
              type="button"
              aria-label="Cancel adding household"
              onClick={() => {
                setAddingHousehold(false);
                setNewHouseholdName("");
              }}
            >
              <X aria-hidden="true" size={15} />
            </Button>
          </div>
        </form>
      ) : (
        <Button
          className="sidebar-secondary-action"
          variant="ghost"
          size="sm"
          type="button"
          disabled={!activeHouseholdId}
          onClick={() => setAddingHousehold(true)}
        >
          <Plus aria-hidden="true" size={15} />
          Add household
        </Button>
      )}
      <Button
        className="sidebar-signout"
        variant="ghost"
        size="sm"
        type="button"
        onClick={onSignOut}
      >
        Sign out
      </Button>
    </div>
  );
}
