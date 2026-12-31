# Nashist

Nashist (نشست) is the Urdu word for a seat. Students find campus events on it and reserve their seats.

CSC337 Advanced Web Technologies, Lab Final Term Exam

Muhammad Abdullah, FA23-BCS-109

Live site: https://nashist-neon.vercel.app

Variant 1: Event / Reservation. The API returns 409 when no seats are left.

## Structure

- `src/` Next.js frontend (App Router, TypeScript, Tailwind CSS)
- `backend/` Express API with the endpoints from the exam paper. Data is kept in memory, so it resets when the server restarts.
- `__tests__/` component tests, `e2e/` Playwright test
- `evidence/` test output and logs
- `DECISIONS.md` rendering strategy of each page

## Run locally

```
npm install
npm --prefix backend install
cp .env.example .env.local     # set NEXTAUTH_SECRET to any long random text
npm run backend                # terminal 1, http://localhost:4000
npm run dev                    # terminal 2, http://localhost:3000
```

Test users: `student1 / pass1234` and `staff1 / pass1234`

## Tests

```
npx playwright install chromium
npm test
```

## Environment variables

| Project | Name | Value |
| --- | --- | --- |
| Frontend | `API_BASE_URL` | Backend URL ending in `/api/v1` |
| Frontend | `NEXTAUTH_SECRET` | Long random text |
| Frontend | `NEXTAUTH_URL` | Only needed locally |
| Backend | `JWT_SECRET` | Long random text |

## Health check and logs

```
curl -i -H "x-correlation-id: exam-FA23-BCS-109" http://localhost:3000/api/health
```
