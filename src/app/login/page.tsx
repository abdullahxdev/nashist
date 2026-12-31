import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <section className="card mx-auto max-w-sm p-6">
      <h1 className="text-2xl font-bold">Log in</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
    </section>
  );
}
