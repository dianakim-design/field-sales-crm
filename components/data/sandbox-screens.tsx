"use client";

import { useMemo } from "react";
import { BusinessDetailView, DetailSkeleton } from "@/components/business/business-detail";
import { BusinessesList } from "@/components/businesses/businesses-list";
import { TodayScreen } from "@/components/today/today-screen";
import { ListSkeleton } from "@/components/ui/list-skeleton";
import { NotFoundView } from "@/components/ui/not-found-view";
import { businessDetail, businessList, todayData } from "@/lib/sandbox/queries";
import { useSandboxData } from "./data-provider";

// The sandbox's way into the same screens the Airtable routes render. Each one reads the
// visitor's copy and hands the screen the exact props the server would.

export function SandboxToday() {
  const data = useSandboxData();
  const today = useMemo(() => (data ? todayData(data) : null), [data]);
  return <TodayScreen data={today} />;
}

export function SandboxBusinesses() {
  const data = useSandboxData();
  const businesses = useMemo(() => (data ? businessList(data) : null), [data]);
  return businesses ? <BusinessesList businesses={businesses} /> : <ListSkeleton withSearch rows={8} />;
}

export function SandboxBusiness({ id, from }: { id: string; from: "today" | "businesses" }) {
  const data = useSandboxData();
  const detail = useMemo(() => (data ? businessDetail(data, id) : undefined), [data, id]);
  if (detail === undefined) return <DetailSkeleton />;
  if (detail === null) return <NotFoundView />;
  return <BusinessDetailView detail={detail} from={from} />;
}
