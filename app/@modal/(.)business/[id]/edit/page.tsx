import { EditBusinessRoute } from "@/components/business/edit-business-route";

// Soft navigation to /business/[id]/edit: the sheet opens over the business.
export default function EditBusinessModal({ params }: PageProps<"/business/[id]/edit">) {
  return <EditBusinessRoute mode="modal" params={params} />;
}
