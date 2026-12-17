import { NewBusinessSheet } from "@/components/businesses/new-business-sheet";

// Soft navigation to /businesses/new: the sheet opens over the Businesses list.
export default function NewBusinessModal() {
  return <NewBusinessSheet mode="modal" />;
}
