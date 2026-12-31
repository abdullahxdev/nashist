import Link from "next/link";
import SeatBar from "./SeatBar";
import { formatDate } from "@/lib/format";
import type { EventResource } from "@/types";

export default function EventCard({ event }: { event: EventResource }) {
  return (
    <article className="card flex flex-col">
      <h2 className="text-lg font-semibold">
        <Link href={`/resources/${event.id}`} className="hover:underline">{event.title}</Link>
      </h2>
      <p className="mt-1 text-sm text-stone-600">{formatDate(event.startsAt)}</p>
      <p className="text-sm text-stone-600">{event.location}</p>
      <p className="mt-3 mb-4 text-stone-700">{event.description}</p>
      <div className="mt-auto">
        <SeatBar seatsLeft={event.seatsLeft} totalSeats={event.totalSeats} />
      </div>
    </article>
  );
}
