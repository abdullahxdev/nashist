import Link from "next/link";
import SeatMap from "@/components/SeatMap";

// SSG: no data and no cookies, so this page is built once as static HTML.
export const dynamic = "force-static";

const steps = [
  ["Find an event", "Search seminars, workshops and contests happening on campus."],
  ["Reserve your seats", "Log in as a student and reserve up to 5 seats at a time."],
  ["Follow the status", "See on your dashboard when staff confirm the reservation."],
];

export default function HomePage() {
  return (
    <>
      <section className="grid items-center gap-10 rounded-xl bg-emerald-950 px-6 py-10 text-white sm:px-10 md:grid-cols-2">
        <div>
          <h1 className="text-4xl font-bold sm:text-5xl sm:leading-tight">Save your seat before the hall fills up</h1>
          <p className="mt-4 text-lg text-emerald-100">
            Nashist shows every seminar, workshop and contest on campus with the seats still left, and lets you reserve
            yours online.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link href="/resources" className="btn-accent">View events</Link>
            <Link href="/dashboard" className="hover:underline">My reservations</Link>
          </div>
        </div>
        <SeatMap />
      </section>
      <section className="pt-10">
        <h2 className="text-xl font-semibold">How it works</h2>
        <ol className="mt-4 grid gap-6 sm:grid-cols-3">
          {steps.map(([title, text], index) => (
            <li key={title}>
              <p className="font-semibold">{index + 1}. {title}</p>
              <p className="mt-1 text-stone-700">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
