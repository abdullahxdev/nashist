import { headers } from "next/headers";
import Link from "next/link";
import EventCard from "@/components/EventCard";
import { apiFetch } from "@/lib/api";
import { getLogger } from "@/lib/logger";
import type { EventResource, Paginated } from "@/types";

// SSR: rendered on every request because of the search text and live seat counts.
export const dynamic = "force-dynamic";

const LIMIT = 6;

type SearchParams = Promise<{ page?: string | string[]; q?: string | string[] }>;
const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function ResourcesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = first(params.q).trim();
  const page = Math.max(1, parseInt(first(params.page), 10) || 1);

  const requestHeaders = await headers();
  const query = new URLSearchParams({ page: String(page), limit: String(LIMIT), q });
  const res = await apiFetch(`/resources?${query}`, {
    cache: "no-store",
    correlationId: requestHeaders.get("x-correlation-id"),
  });
  getLogger(requestHeaders).info({ page, q, status: res.status }, "events page loaded");
  if (!res.ok) throw new Error("Could not load events");
  const { data, meta }: Paginated<EventResource> = await res.json();

  const pageLink = (target: number) => `/resources?${new URLSearchParams({ ...(q && { q }), page: String(target) })}`;

  return (
    <>
      <h1 className="text-2xl font-bold">Events</h1>
      <form action="/resources" className="mt-4 flex max-w-md gap-2">
        <input name="q" defaultValue={q} placeholder="Search events" aria-label="Search events" className="input" />
        <button className="btn">Search</button>
      </form>

      {data.length === 0 ? (
        <p className="mt-6">No events found.</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((event) => <EventCard key={event.id} event={event} />)}
        </div>
      )}

      <nav aria-label="Pagination" className="mt-6 flex items-center gap-4">
        {meta.page > 1 && <Link href={pageLink(meta.page - 1)} className="link">Previous</Link>}
        <span>Page {meta.page} of {meta.totalPages}</span>
        {meta.page < meta.totalPages && <Link href={pageLink(meta.page + 1)} className="link">Next</Link>}
      </nav>
    </>
  );
}
