"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

// The session is read in the browser. Reading it in the layout would read
// cookies on the server and make every page dynamic.
export default function AuthMenu() {
  const { data: session, status } = useSession();

  if (status === "loading") return null;
  if (!session) return <Link href="/login" className="ml-auto hover:underline">Log in</Link>;

  const isStaff = session.user.role === "staff";
  return (
    <>
      <Link href={isStaff ? "/staff" : "/dashboard"} className="hover:underline">
        {isStaff ? "Staff" : "Dashboard"}
      </Link>
      <span className="ml-auto text-sm text-emerald-200">{session.user.name} ({session.user.role})</span>
      <button onClick={() => signOut({ callbackUrl: "/" })} className="cursor-pointer hover:underline">Log out</button>
    </>
  );
}
