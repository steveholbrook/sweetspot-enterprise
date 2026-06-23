import { DemandScreen } from "@/components/assessment/assessment-ui";
export default async function Page({params}:{params:Promise<{id:string}>}){ const {id}=await params; return <DemandScreen id={id}/> }
