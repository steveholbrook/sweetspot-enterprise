import { redirect } from "next/navigation";
export default async function StartPage({ searchParams }: { searchParams?: Promise<Record<string, string>> }) {
  const params = await searchParams; const id = params?.address ? encodeURIComponent(params.address.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")) : "60-moreham-street";
  redirect(`/assessment/${id || "60-moreham-street"}/demand`);
}
