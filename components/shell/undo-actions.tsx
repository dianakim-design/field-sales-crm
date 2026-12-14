"use client";

import { setBusinessArchived } from "@/app/actions/businesses";
import { setFollowUpDone } from "@/app/actions/follow-ups";

/**
 * Next resolves a Server Action against the client code of the page that sends it. An Undo toast
 * can outlive its page (Archive sends the rep back to the list), so the actions behind Undo are
 * imported here, in the root layout, which every page includes. Renders nothing.
 */
export const UNDO_ACTIONS = { setBusinessArchived, setFollowUpDone };

export function UndoActions() {
  return null;
}
