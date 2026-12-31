"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section>
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2">The booking service could not be reached. Please try again.</p>
      <button onClick={reset} className="btn mt-4">Try again</button>
    </section>
  );
}
