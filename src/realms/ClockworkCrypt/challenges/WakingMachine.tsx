import type { ActivityViewProps } from "@core/realm/types";

/**
 * The task 4.1 stand-in close-up. Not used since tasks 4.6 to 4.8 built the three activities;
 * nothing imports it, so it is not in any bundle.
 * Spec 4: delete this file and components/standIns.tsx (the agent could not delete files).
 */
export default function WakingMachine({ definition }: ActivityViewProps) {
  return <div data-activity-view={definition.id} data-stand-in="" />;
}
