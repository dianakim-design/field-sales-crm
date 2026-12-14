import { BusinessRoute } from "@/components/business/business-route";

export default function BusinessPage({ params, searchParams }: PageProps<"/business/[id]">) {
  return <BusinessRoute params={params} searchParams={searchParams} />;
}
