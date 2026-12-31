"use client";

import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { requestJson } from "@/lib/client-api";
import type { Booking } from "@/types";

export default function StatusForm() {
  const [id, setId] = useState("");
  const [status, setStatus] = useState("confirmed");

  const update = useMutation({
    mutationFn: () =>
      requestJson<Booking>(`/api/staff/bookings/${encodeURIComponent(id.trim())}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    update.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-4">
      <label className="block">
        Reservation ID
        <input value={id} onChange={(e) => setId(e.target.value)} required className="input mt-1" />
      </label>
      <label className="block">
        New status
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input mt-1">
          <option value="confirmed">confirmed</option>
          <option value="attended">attended</option>
        </select>
      </label>
      {update.isError && <p role="alert" className="error">{update.error.message}</p>}
      {update.isSuccess && (
        <p role="status" className="text-green-700">
          Reservation {update.data.id} ({update.data.resourceTitle}) is now {update.data.status}
        </p>
      )}
      <button disabled={update.isPending} className="btn">Update</button>
    </form>
  );
}
