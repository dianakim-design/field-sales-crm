import { Suspense } from "react";
import { EditBusinessSheet } from "./edit-business-sheet";

type Props = { mode: "modal" | "page"; params: Promise<{ id: string }> };

/** Edit business sheet. Used by the intercepted route and the direct /edit page. The sheet loads its own values. */
export function EditBusinessRoute({ mode, params }: Props) {
  return (
    <Suspense fallback={<EditBusinessSheet mode={mode} id={null} />}>
      <EditBusinessWithId mode={mode} params={params} />
    </Suspense>
  );
}

async function EditBusinessWithId({ mode, params }: Props) {
  const { id } = await params;
  return <EditBusinessSheet mode={mode} id={id} />;
}
