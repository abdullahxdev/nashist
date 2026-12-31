import Link from "next/link";
import { notFound } from "next/navigation";
import SeatBar from "@/components/SeatBar";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { EventResource, Paginated } from "@/types";

// ISR: static HTML that is rebuilt in the background at most every 60 seconds.
// It is also refreshed right after a reservation, see api/bookings/route.ts.
export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const res = await apiFetch("/resources?page=1&limit=100");
    if (!res.ok) return [];
    const { data }: Paginated<EventResource> = await res.json();
    return data.map((event) => ({ id: String(event.id) }));
  } catch {
    // API is down during the build: pages are generated on the first visit.
    return [];
  }
}

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await apiFetch(`/resources/${encodeURIComponent(id)}`, { next: { revalidate: 60 } });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error("Could not load the event");
  const event: EventResource = await res.json();

  return (
    <article className="card max-w-2xl p-6">
      <h1 className="text-2xl font-bold">{event.title}</h1>
      <p className="mt-3">{event.description}</p>
      <dl className="mt-4 grid grid-cols-[6rem_1fr] gap-y-2">
        <dt className="text-stone-600">When</dt>
        <dd>{formatDate(event.startsAt)}</dd>
        <dt className="text-stone-600">Where</dt>
        <dd>{event.location}</dd>
      </dl>
      <div className="mt-5 max-w-sm">
        <SeatBar seatsLeft={event.seatsLeft} totalSeats={event.totalSeats} />
      </div>
      <div className="mt-6 flex items-center gap-6">
        <Link href={`/dashboard?event=${event.id}`} className="btn">Reserve seats</Link>
        <Link href="/resources" className="link">Back to events</Link>
      </div>
    </article>
  );
}
