"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormDescription, FormField, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = React.useState("demo@sweetspot.com.au");
  const [password, setPassword] = React.useState("SweetSpotDemo123!");
  const [message, setMessage] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const next = searchParams.get("next") ?? "/dashboard";

  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    if (!configured || process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
      router.push(next);
      return;
    }

    const supabase = createClient();
    const result =
      mode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: `${window.location.origin}/dashboard`
            }
          });

    if (result.error) {
      setMessage(result.error.message);
      setLoading(false);
      return;
    }

    router.push(next);
    router.refresh();
  }

  async function sendMagicLink() {
    setLoading(true);
    setMessage(null);

    if (!configured || process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
      setMessage("Demo mode: magic link would be sent when Supabase is configured.");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`
      }
    });
    setMessage(error ? error.message : "Magic link sent. Check your inbox.");
    setLoading(false);
  }

  async function resetPassword() {
    setLoading(true);
    setMessage(null);

    if (!configured || process.env.NEXT_PUBLIC_DEMO_MODE === "true") {
      setMessage("Demo mode: password reset would be sent when Supabase is configured.");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/settings`
    });
    setMessage(error ? error.message : "Password reset link sent.");
    setLoading(false);
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>{mode === "login" ? "Log in to Sweet Spot" : "Create your Sweet Spot account"}</CardTitle>
        <CardDescription>
          Use email/password, a magic link, or configure Google OAuth in Supabase for production.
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
            <FormDescription>Demo mode accepts the prefilled credentials and skips Supabase.</FormDescription>
          </FormField>
          {message ? <FormMessage>{message}</FormMessage> : null}
          <Button className="w-full" type="submit" disabled={loading}>
            {loading ? "Please wait" : mode === "login" ? "Log in" : "Register"}
          </Button>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button type="button" variant="outline" onClick={sendMagicLink} disabled={loading}>
              Magic link
            </Button>
            <Button type="button" variant="outline" disabled title="Configure Google OAuth in Supabase">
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
