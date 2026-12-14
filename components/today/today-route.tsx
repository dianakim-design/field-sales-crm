import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import { getTodayData } from "@/lib/data";
import { TodayScreen } from "./today-screen";

/** Today with its data and a skeleton while it loads. */
export function TodayRoute() {
  return (
    <Suspense fallback={<TodayScreen data={null} />}>
      <TodayData />
    </Suspense>
  );
}

async function TodayData() {
  const data = await getTodayData().catch((error: unknown) => {
    unstable_rethrow(error); // Let Next handle its own signals; only database errors land here.
    return null;
  });
  return data ? <TodayScreen data={data} /> : <TodayScreen data={null} failed />;
}
