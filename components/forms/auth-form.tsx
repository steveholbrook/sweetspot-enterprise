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

    // Firebase Auth will replace this legacy account form. The clean homeowner flow does not require sign-in.
    router.push(next);
    router.refresh();
  }

  async function sendMagicLink() {
    setLoading(true);
    setMessage("Firebase email-link sign-in is not enabled for this clean intake build.");
    setLoading(false);
  }

  async function resetPassword() {
    setLoading(true);
    setMessage("Firebase password reset is not enabled for this clean intake build.");
    setLoading(false);
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>{mode === "login" ? "Log in to Sweet Spot" : "Create your Sweet Spot account"}</CardTitle>
        <CardDescription>
          The clean homeowner intake flow starts from the address form; Firebase Auth can be added for saved accounts later.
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
            <FormDescription>This legacy form redirects to the assessment workspace in the clean build.</FormDescription>
          </FormField>
          {message ? <FormMessage>{message}</FormMessage> : null}
          <Button className="w-full" type="submit" disabled={loading}>
            {loading ? "Please wait" : mode === "login" ? "Log in" : "Register"}
          </Button>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button type="button" variant="outline" onClick={sendMagicLink} disabled={loading}>
              Magic link
            </Button>
            <Button type="button" variant="outline" disabled title="Firebase OAuth is not configured in this build">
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
