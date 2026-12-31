import Link from "next/link";
import AuthMenu from "./AuthMenu";

export default function Navbar() {
  return (
    <header className="bg-emerald-950 text-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold">
          <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
            <path d="M6 3h12a2 2 0 0 1 2 2v9H4V5a2 2 0 0 1 2-2Z" className="fill-amber-400" />
            <path d="M2 16h20v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z" className="fill-white" />
          </svg>
          Nashist
        </Link>
        <Link href="/resources" className="hover:underline">Events</Link>
        <AuthMenu />
      </nav>
    </header>
  );
}
