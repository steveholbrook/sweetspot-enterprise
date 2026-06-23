import Link from "next/link";
import { LandingHero } from "@/components/assessment/landing-hero";
export default function HomePage(){ return <main className="min-h-screen"><header className="border-b bg-background/95"><div className="container flex h-16 items-center justify-between"><Link href="/" className="font-semibold">Sweet Spot</Link><span className="text-sm text-muted-foreground">Free homeowner assessment</span></div></header><LandingHero/></main> }
