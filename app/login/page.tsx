import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/forms/auth-form";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full space-y-6">
        <div className="text-center">
          <Link href="/" className="text-xl font-semibold">
            Sweet Spot
          </Link>
          <p className="mt-2 text-sm text-muted-foreground">Residential energy planning and optimisation.</p>
        </div>
        <Suspense fallback={<div className="text-center text-sm text-muted-foreground">Loading sign-in form...</div>}>
          <AuthForm mode="login" />
        </Suspense>
      </div>
    </main>
  );
}
