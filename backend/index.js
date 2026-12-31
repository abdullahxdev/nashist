// Nashist API (variant 1: Event / Reservation).
// Implements the endpoint table of the exam. Data is kept in memory.
const express = require("express");
const jwt = require("jsonwebtoken");

const isProduction = process.env.NODE_ENV === "production";
if (isProduction && !process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable is missing");
}
const JWT_SECRET = process.env.JWT_SECRET || "local-dev-secret";

// Test users given in the exam paper.
const users = [
  { id: "u1", username: "student1", password: "pass1234", role: "student" },
  { id: "u2", username: "staff1", password: "pass1234", role: "staff" },
];

const events = [
  ["1", "AI Seminar", "Introduction to large language models and their use in industry.", "Auditorium 1", "2027-01-12T10:00:00+05:00", 100, 40],
  ["2", "Web Development Workshop", "Hands on session on Next.js, routing and server components.", "Lab 4, CS Block", "2027-01-14T11:00:00+05:00", 30, 5],
  ["3", "Career Fair", "Meet software companies hiring fresh graduates.", "Main Ground", "2027-01-18T09:00:00+05:00", 200, 120],
  ["4", "Startup Pitch Night", "Student teams present their business ideas to investors.", "Auditorium 2", "2027-01-20T17:00:00+05:00", 50, 50],
  ["5", "Cloud Computing Talk", "Deploying and monitoring applications in the cloud.", "Seminar Hall", "2027-01-22T14:00:00+05:00", 60, 58],
  ["6", "Programming Contest", "Three hour individual problem solving contest.", "Lab 1, CS Block", "2027-01-25T09:30:00+05:00", 80, 33],
  ["7", "Cyber Security Session", "Common web attacks and how to defend against them.", "Seminar Hall", "2027-01-28T12:00:00+05:00", 60, 12],
  ["8", "Final Year Project Expo", "Final year students show their projects.", "Exhibition Hall", "2027-02-03T10:00:00+05:00", 150, 70],
].map(([id, title, description, location, startsAt, totalSeats, bookedSeats]) => ({
  id, title, description, location, startsAt, totalSeats, seatsLeft: totalSeats - bookedSeats,
}));

const bookings = [];
let nextBookingId = 1;

// A booking can only move one way: pending, then confirmed, then attended.
const STATUS_ORDER = ["pending", "confirmed", "attended"];

const app = express();
app.use(express.json());

// Every request is logged with the correlation ID sent by the frontend.
app.use((req, res, next) => {
  const correlationId = req.get("x-correlation-id");
  if (correlationId) res.set("x-correlation-id", correlationId);
  res.on("finish", () => {
    console.log(JSON.stringify({ service: "backend", correlationId, method: req.method, path: req.path, status: res.statusCode }));
  });
  next();
});

function requireRole(role) {
  return (req, res, next) => {
    const [scheme, token] = (req.get("authorization") || "").split(" ");
    if (scheme !== "Bearer" || !token) return res.status(401).json({ message: "Login required" });
    try {
      req.user = jwt.verify(token, JWT_SECRET);
    } catch {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    if (req.user.role !== role) return res.status(403).json({ message: `Only ${role} can do this` });
    next();
  };
}

const api = express.Router();

api.post("/auth/login", (req, res) => {
  const { username, password } = req.body || {};
  const user = users.find((u) => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ message: "Wrong username or password" });
  const publicUser = { id: user.id, username: user.username, role: user.role };
  const accessToken = jwt.sign(publicUser, JWT_SECRET, { expiresIn: "8h" });
  res.json({ accessToken, user: publicUser });
});

api.get("/resources", (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const q = String(req.query.q || "").trim().toLowerCase();
  const found = events.filter((e) => `${e.title} ${e.description} ${e.location}`.toLowerCase().includes(q));
  res.json({
    data: found.slice((page - 1) * limit, page * limit),
    meta: { page, limit, total: found.length, totalPages: Math.max(1, Math.ceil(found.length / limit)) },
  });
});

api.get("/resources/:id", (req, res) => {
  const event = events.find((e) => e.id === req.params.id);
  if (!event) return res.status(404).json({ message: "Event not found" });
  res.json(event);
});

api.post("/bookings", requireRole("student"), (req, res) => {
  const { resourceId, seats } = req.body || {};
  const event = events.find((e) => e.id === resourceId);
  if (!event) return res.status(422).json({ message: "Please choose a valid event" });
  if (!Number.isInteger(seats) || seats < 1 || seats > 5) {
    return res.status(422).json({ message: "Seats must be a whole number from 1 to 5" });
  }
  if (event.seatsLeft === 0) return res.status(409).json({ message: `No seats left for ${event.title}` });
  if (seats > event.seatsLeft) {
    return res.status(409).json({ message: `No seats left for this request. ${event.title} has only ${event.seatsLeft} remaining` });
  }
  event.seatsLeft -= seats;
  const booking = {
    id: String(nextBookingId++),
    userId: req.user.id,
    resourceId: event.id,
    resourceTitle: event.title,
    seats,
    status: STATUS_ORDER[0],
    createdAt: new Date().toISOString(),
  };
  bookings.push(booking);
  res.status(201).json(booking);
});

api.get("/bookings/mine", requireRole("student"), (req, res) => {
  res.json({ data: bookings.filter((b) => b.userId === req.user.id).reverse() });
});

api.patch("/bookings/:id/status", requireRole("staff"), (req, res) => {
  const booking = bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ message: "Reservation not found" });
  const next = STATUS_ORDER.indexOf(req.body?.status);
  if (next === -1) return res.status(422).json({ message: `Status must be one of ${STATUS_ORDER.join(", ")}` });
  if (next !== STATUS_ORDER.indexOf(booking.status) + 1) {
    return res.status(409).json({ message: `Cannot change status from ${booking.status} to ${req.body.status}` });
  }
  booking.status = req.body.status;
  res.json(booking);
});

app.use("/api/v1", api);
app.get("/", (req, res) => res.json({ name: "Nashist API", base: "/api/v1" }));

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API running on http://localhost:${port}/api/v1`));

module.exports = app;
