"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormDescription, FormField, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = React.useState("demo@sweetspot.com.au");
  const [password, setPassword] = React.useState("SweetSpotDemo123!");
  const [message, setMessage] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const next = searchParams.get("next") ?? "/dashboard";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    router.push(next);
  }

  async function sendMagicLink() {
    setMessage("Firebase Auth email-link setup is pending; demo navigation is available for now.");
  }

  async function resetPassword() {
    setMessage("Firebase Auth password reset setup is pending; demo navigation is available for now.");
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>{mode === "login" ? "Log in to Sweet Spot" : "Create your Sweet Spot account"}</CardTitle>
        <CardDescription>
          Use email/password or a magic link once Firebase Auth is configured for production.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form onSubmit={handleSubmit}>
          <FormField>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </FormField>
          <FormField>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            <FormDescription>Demo mode accepts the prefilled credentials while Firebase Auth is configured.</FormDescription>
          </FormField>
          {message ? <FormMessage>{message}</FormMessage> : null}
          <Button className="w-full" type="submit" disabled={loading}>
            {loading ? "Please wait" : mode === "login" ? "Log in" : "Register"}
          </Button>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button type="button" variant="outline" onClick={sendMagicLink} disabled={loading}>
              Magic link
            </Button>
            <Button type="button" variant="outline" disabled title="Configure Google OAuth in Firebase">
              Google OAuth
            </Button>
          </div>
          {mode === "login" ? (
            <Button type="button" variant="ghost" onClick={resetPassword} disabled={loading}>
              Send password reset
            </Button>
          ) : null}
        </Form>
      </CardContent>
    </Card>
  );
}
