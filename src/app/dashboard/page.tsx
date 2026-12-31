import { Suspense } from "react";
import Dashboard from "@/components/Dashboard";

export default function DashboardPage() {
  return (
    <>
      <h1 className="text-2xl font-bold">My reservations</h1>
      <Suspense>
        <Dashboard />
      </Suspense>
    </>
  );
}
