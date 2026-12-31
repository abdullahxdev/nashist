import pino from "pino";

const logger = pino({ level: process.env.LOG_LEVEL ?? "info", base: { service: "web" } });

// Returns a child logger. Every line it writes contains the correlation ID.
export function getLogger(headers: Headers) {
  return logger.child({ correlationId: headers.get("x-correlation-id") ?? "none" });
}
