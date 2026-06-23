import { InventorySection } from "@/components/assessment/assessment-ui";
export default async function Page({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <main className="mx-auto max-w-5xl px-5 py-8"><InventorySection id={id} /></main>; }
