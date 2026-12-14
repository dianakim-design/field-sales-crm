import { InsetGroup, InsetRow } from "./inset-group";

/** Skeleton rows for lists while data loads. */
export function ListSkeleton({ rows = 5, withSearch = false }: { rows?: number; withSearch?: boolean }) {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse">
      {withSearch && <div className="mb-6 h-[50px] rounded-chip bg-card" />}
      <div className="mb-2 h-3 w-20 rounded-pill bg-card" />
      <InsetGroup>
        {Array.from({ length: rows }, (_, i) => (
          <InsetRow key={i} leading={<span className="block size-10 rounded-full bg-card" />}>
            <span className="flex-1 space-y-2 py-0.5">
              <span className="block h-3.5 w-2/3 rounded-pill bg-card" />
              <span className="block h-3 w-1/3 rounded-pill bg-card" />
            </span>
          </InsetRow>
        ))}
      </InsetGroup>
    </div>
  );
}
