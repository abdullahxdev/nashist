import Link from "next/link";

export default function EventNotFound() {
  return (
    <section>
      <h1 className="text-2xl font-bold">404: Event not found</h1>
      <p className="mt-2">There is no event with this id. It may have been removed.</p>
      <Link href="/resources" className="btn mt-4">See all events</Link>
    </section>
  );
}
