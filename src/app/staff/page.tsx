import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import StatusForm from "@/components/StatusForm";
import { apiFetch } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import type { EventResource, Paginated } from "@/types";

// SSR: depends on the logged in user, so it must never be cached.
export const dynamic = "force-dynamic";

export default async function StaffPage() {
  // The role is checked again here. If the middleware is skipped or
  // misconfigured, staff data is still not sent.
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/staff");
  if (session.user.role !== "staff") redirect("/forbidden");

  const res = await apiFetch("/resources?page=1&limit=100", {
    cache: "no-store",
    correlationId: (await headers()).get("x-correlation-id"),
  });
  if (!res.ok) throw new Error("Could not load events");
  const { data }: Paginated<EventResource> = await res.json();

  return (
    <>
      <h1 className="text-2xl font-bold">Staff</h1>
      <div className="mt-6 grid items-start gap-6 md:grid-cols-[20rem_1fr]">
        <section className="card">
          <h2 className="text-lg font-semibold">Update reservation status</h2>
          <StatusForm />
        </section>
        <section>
          <h2 className="text-lg font-semibold">Seats reserved per event</h2>
          <table className="mt-3 w-full border border-stone-200 bg-white text-left">
            <thead className="bg-stone-100">
              <tr>
                <th className="p-2">Event</th>
                <th className="p-2">Reserved</th>
                <th className="p-2">Left</th>
              </tr>
            </thead>
            <tbody>
              {data.map((event) => (
                <tr key={event.id} className="border-t border-stone-200">
                  <td className="p-2">{event.title}</td>
                  <td className="p-2">
                    {event.totalSeats - event.seatsLeft} of {event.totalSeats}
                  </td>
                  <td className="p-2">{event.seatsLeft}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
