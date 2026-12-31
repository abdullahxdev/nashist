import { render, screen } from "@testing-library/react";
import EventCard from "@/components/EventCard";

const event = {
  id: "1",
  title: "AI Seminar",
  description: "Intro",
  location: "Auditorium 1",
  startsAt: "2027-01-12T10:00:00+05:00",
  totalSeats: 100,
  seatsLeft: 60,
};

test("event card shows its availability", () => {
  const { rerender } = render(<EventCard event={event} />);
  expect(screen.getByText("60 of 100 seats left")).toBeInTheDocument();

  rerender(<EventCard event={{ ...event, seatsLeft: 0 }} />);
  expect(screen.getByText("No seats left")).toBeInTheDocument();
});
