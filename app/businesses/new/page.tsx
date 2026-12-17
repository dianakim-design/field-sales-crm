import { NewBusinessSheet } from "@/components/businesses/new-business-sheet";
import BusinessesPage from "../page";

// Opened directly (shared link or refresh): show the sheet over the Businesses list.
export default function NewBusinessPage() {
  return (
    <>
      <BusinessesPage />
      <NewBusinessSheet mode="page" />
    </>
  );
}
