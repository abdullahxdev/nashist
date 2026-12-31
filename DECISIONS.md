# Nashist: rendering decisions

Muhammad Abdullah, FA23-BCS-109. Variant: 9 mod 4 = 1 (Event / Reservation).

| Page | Strategy | Reason |
| --- | --- | --- |
| `/` | SSG | The content is the same for everyone and does not come from the API, so it is built once and served as static HTML. |
| `/resources` | SSR (dynamic, `no-store`) | The result depends on the search text and page number, and seat counts change often, so it is rendered on every request. |
| `/resources/[id]` | ISR (`revalidate = 60`) | Event details rarely change, so a cached page is fast. It is rebuilt at most every 60 seconds, and also right after a reservation with `revalidatePath`. If the seat count is a little old, the API still makes the final check and returns 409. |
| `/dashboard` | Static shell with a Client Component | The list belongs to one user and needs loading states, a form and optimistic updates, so the data is loaded in the browser with TanStack Query. |
| `/staff` | SSR (dynamic, `no-store`) | It depends on the logged in user. The role is checked on the server for every request and the result must not be cached. |
| `/login` | Static shell with a Client Component | The page is the same for everyone, only the form needs JavaScript. |
| `/forbidden` | SSG | Fixed message with no data. |

Server Components are the default. `"use client"` is used only where state, events or browser hooks are needed. The session in the navigation bar is read in a small Client Component, because reading cookies in the shared layout would make every page dynamic.
