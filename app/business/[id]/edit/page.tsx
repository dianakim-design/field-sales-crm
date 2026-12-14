import { BusinessRoute } from "@/components/business/business-route";
import { EditBusinessRoute } from "@/components/business/edit-business-route";

// Opened directly (shared link or refresh): show the sheet over the business.
export default function EditBusinessPage({ params, searchParams }: PageProps<"/business/[id]/edit">) {
  return (
    <>
      <BusinessRoute params={params} searchParams={searchParams} />
      <EditBusinessRoute mode="page" params={params} />
    </>
  );
}
