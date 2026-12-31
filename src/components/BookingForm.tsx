"use client";

import { useState, type FormEvent } from "react";
import type { EventResource, NewBooking } from "@/types";

interface Props {
  events: EventResource[];
  defaultEventId?: string;
  pending?: boolean;
  error?: string; // message returned by the API, for example on a 409
  onSubmit: (input: NewBooking) => void;
}

export default function BookingForm({ events, defaultEventId = "", pending, error, onSubmit }: Props) {
  const [eventId, setEventId] = useState(defaultEventId);
  const [seats, setSeats] = useState("1");
  const [validationError, setValidationError] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const seatCount = Number(seats);
    if (!eventId) return setValidationError("Please choose an event");
    if (!Number.isInteger(seatCount) || seatCount < 1 || seatCount > 5) {
      return setValidationError("Seats must be a whole number from 1 to 5");
    }
    setValidationError("");
    onSubmit({ resourceId: eventId, seats: seatCount });
  }

  const message = validationError || (!pending && error);

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-3 space-y-4">
      <label className="block">
        Event
        {/* Full events stay selectable, the API decides and returns 409. */}
        <select value={eventId} onChange={(e) => setEventId(e.target.value)} className="input mt-1">
          <option value="">Choose an event</option>
          {events.map((event) => (
            <option key={event.id} value={event.id}>{event.title} ({event.seatsLeft} left)</option>
          ))}
        </select>
      </label>
      <label className="block">
        Seats
        <input type="number" min={1} max={5} value={seats} onChange={(e) => setSeats(e.target.value)} className="input mt-1" />
      </label>
      {message && <p role="alert" className="error">{message}</p>}
      <button disabled={pending} className="btn w-full">{pending ? "Reserving..." : "Reserve"}</button>
    </form>
  );
}
