interface Props {
  seatsLeft: number;
  totalSeats: number;
}

// Shows how full an event is, as text and as a bar.
export default function SeatBar({ seatsLeft, totalSeats }: Props) {
  const isFull = seatsLeft === 0;
  const reservedPercent = Math.round(((totalSeats - seatsLeft) / totalSeats) * 100);
  return (
    <div>
      <p className={`text-sm font-medium ${isFull ? "text-red-700" : "text-green-800"}`}>
        {isFull ? "No seats left" : `${seatsLeft} of ${totalSeats} seats left`}
      </p>
      <div aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-200">
        <div className={`h-full ${isFull ? "bg-red-600" : "bg-green-600"}`} style={{ width: `${reservedPercent}%` }} />
      </div>
    </div>
  );
}
