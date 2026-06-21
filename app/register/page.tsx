import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/forms/auth-form";

export default function RegisterPage() {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full space-y-6">
        <div className="text-center">
          <Link href="/" className="text-xl font-semibold">
            Sweet Spot
          </Link>
          <p className="mt-2 text-sm text-muted-foreground">Create a homeowner, consultant or admin account.</p>
        </div>
        <Suspense fallback={<div className="text-center text-sm text-muted-foreground">Loading registration form...</div>}>
          <AuthForm mode="register" />
        </Suspense>
      </div>
    </main>
  );
}
