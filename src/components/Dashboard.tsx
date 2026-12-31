"use client";

import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import BookingForm from "./BookingForm";
import StatusBadge from "./StatusBadge";
import { requestJson } from "@/lib/client-api";
import type { Booking, EventResource, NewBooking, Paginated } from "@/types";

const BOOKINGS_KEY = ["bookings", "mine"];
const EVENTS_KEY = ["events"];

export default function Dashboard() {
  const { data: session } = useSession();
  const selectedEvent = useSearchParams().get("event") ?? "";
  const queryClient = useQueryClient();
  const isStudent = session?.user.role === "student";

  const bookings = useQuery({
    queryKey: BOOKINGS_KEY,
    queryFn: async () => (await requestJson<{ data: Booking[] }>("/api/bookings")).data,
    enabled: isStudent,
  });

  const events = useQuery({
    queryKey: EVENTS_KEY,
    queryFn: async () => (await requestJson<Paginated<EventResource>>("/api/resources?limit=100")).data,
    enabled: isStudent,
  });

  const createBooking = useMutation({
    mutationFn: (input: NewBooking) =>
      requestJson<Booking>("/api/bookings", { method: "POST", body: JSON.stringify(input) }),

    // 1. Before the request: save the old list and show the new booking at once.
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: BOOKINGS_KEY });
      const previous = queryClient.getQueryData<Booking[]>(BOOKINGS_KEY);
      const optimistic: Booking = {
        id: `temp-${Date.now()}`,
        resourceId: input.resourceId,
        resourceTitle: events.data?.find((e) => e.id === input.resourceId)?.title ?? "Event",
        seats: input.seats,
        status: "saving",
        createdAt: new Date().toISOString(),
      };
      queryClient.setQueryData<Booking[]>(BOOKINGS_KEY, (old = []) => [optimistic, ...old]);
      return { previous };
    },

    // 2. The API returned an error: put the old list back.
    onError: (_error, _input, context) => {
      queryClient.setQueryData(BOOKINGS_KEY, context?.previous);
    },

    // 3. In both cases: load the real data again.
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: BOOKINGS_KEY }),
        queryClient.invalidateQueries({ queryKey: EVENTS_KEY }),
      ]),
  });

  if (session && !isStudent) return <p className="mt-4">Only students can make reservations.</p>;

  return (
    <div className="mt-6 grid items-start gap-6 md:grid-cols-[20rem_1fr]">
      <section className="card">
        <h2 className="text-lg font-semibold">New reservation</h2>
        {events.isError && <p role="alert" className="error mt-3">{events.error.message}</p>}
        <BookingForm
          events={events.data ?? []}
          defaultEventId={selectedEvent}
          pending={createBooking.isPending}
          error={createBooking.error?.message}
          onSubmit={(input) => createBooking.mutate(input)}
        />
      </section>

      <section>
        <h2 className="text-lg font-semibold">Reserved events</h2>
        {bookings.isPending && <p className="mt-3">Loading your reservations...</p>}
        {bookings.isError && (
          <div role="alert" className="error mt-3">
            <p>{bookings.error.message}</p>
            <button onClick={() => bookings.refetch()} className="mt-1 cursor-pointer underline">Try again</button>
          </div>
        )}
        {bookings.data?.length === 0 && <p className="mt-3">You have no reservations yet.</p>}
        <ul aria-label="Reservations" className="mt-3 space-y-3">
          {bookings.data?.map((booking) => (
            <li key={booking.id} className={`card ${booking.status === "saving" ? "opacity-60" : ""}`}>
              <div className="flex items-start justify-between gap-4">
                <p className="font-semibold">{booking.resourceTitle}</p>
                <StatusBadge status={booking.status} />
              </div>
              <p className="mt-1 text-sm text-stone-600">
                {booking.status !== "saving" && `Reservation ID ${booking.id}, `}
                {booking.seats} {booking.seats === 1 ? "seat" : "seats"}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
