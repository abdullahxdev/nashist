import Link from "next/link";

export default function NotFound() {
  return (
    <section>
      <h1 className="text-2xl font-bold">404: Page not found</h1>
      <Link href="/" className="btn mt-4">Go to home page</Link>
    </section>
  );
}
