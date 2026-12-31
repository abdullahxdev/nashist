const ROWS = 6;
const SEATS_PER_ROW = 10;
const TAKEN = new Set([3, 4, 11, 12, 13, 17, 22, 25, 26, 30, 31, 34, 35, 38, 43, 44, 45, 46, 50, 52, 53, 57, 58]);
const YOURS = new Set([23, 24]);

// Decorative hall plan for the landing page.
export default function SeatMap() {
  return (
    <div aria-hidden className="mx-auto w-full max-w-sm">
      <div className="mx-auto mb-6 w-3/4 rounded-t-lg bg-emerald-800 py-1.5 text-center text-sm text-emerald-100">Stage</div>
      <div className="grid grid-cols-10 gap-2">
        {Array.from({ length: ROWS * SEATS_PER_ROW }, (_, seat) => (
          <span
            key={seat}
            className={`aspect-square rounded-t-md rounded-b-xs ${
              YOURS.has(seat) ? "bg-amber-400" : TAKEN.has(seat) ? "bg-emerald-800" : "border border-emerald-600"
            }`}
          />
        ))}
      </div>
      <p className="mt-4 text-center text-sm text-emerald-200">
        <span className="text-amber-400">Your seats</span>, taken and free
      </p>
    </div>
  );
}
