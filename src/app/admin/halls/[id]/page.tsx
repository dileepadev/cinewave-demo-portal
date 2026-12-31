import { notFound } from "next/navigation";
import { HallForm } from "@/components/HallForm";
import { load, requireStaff } from "@/lib/api";
import type { Hall } from "@/lib/types";

export const metadata = { title: "Hall" };

export default async function EditHallPage({ params }: PageProps<"/admin/halls/[id]">) {
  const { id } = await params;
  const { readOnly } = await requireStaff(`/admin/halls/${id}`);
  const hall =
    id === "new" ? undefined : (await load<Hall[]>("/v1/halls")).find((h) => h.id === id);
  if (id !== "new" && !hall) notFound();
  return (
    <>
      <h1 className="text-3xl">{hall?.name ?? "Add a hall"}</h1>
      <HallForm key={id} hall={hall} readOnly={readOnly} />
    </>
  );
}
