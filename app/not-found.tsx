import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="px-5 pt-[max(20px,env(safe-area-inset-top))]">
      <div className="mt-6 rounded-card bg-surface px-5 py-8 text-center shadow-sm">
        <p className="text-base font-medium text-ink">This page doesn&apos;t exist or was archived.</p>
        <Link href="/" className={buttonClasses("secondary", "mt-5")}>
          Back to today
        </Link>
      </div>
    </div>
  );
}
