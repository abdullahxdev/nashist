"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getSession, signIn } from "next-auth/react";

export default function LoginForm() {
  const router = useRouter();
  const callbackUrl = useSearchParams().get("callbackUrl");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError("");
    setBusy(true);
    const result = await signIn("credentials", {
      username: form.get("username"),
      password: form.get("password"),
      redirect: false,
    });
    if (!result?.ok) {
      setError(result?.error === "CredentialsSignin" ? "Wrong username or password" : "Login service is not available");
      setBusy(false);
      return;
    }
    const session = await getSession();
    const home = session?.user.role === "staff" ? "/staff" : "/dashboard";
    // Only paths of this site are accepted, never a link to another site.
    router.push(callbackUrl && /^\/[\w-]/.test(callbackUrl) ? callbackUrl : home);
  }

  return (
    // method="post" keeps the password out of the URL if the form is sent
    // before the page's JavaScript has loaded.
    <form method="post" onSubmit={handleSubmit} className="mt-4 space-y-4">
      <label className="block">
        Username
        <input name="username" required autoComplete="username" className="input mt-1" />
      </label>
      <label className="block">
        Password
        <input name="password" type="password" required autoComplete="current-password" className="input mt-1" />
      </label>
      {error && <p role="alert" className="error">{error}</p>}
      <button disabled={busy} className="btn w-full">{busy ? "Logging in..." : "Log in"}</button>
    </form>
  );
}
