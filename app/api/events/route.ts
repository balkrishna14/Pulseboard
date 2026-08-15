import { subscribeToEvents, EVENTS } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Send initial connected event
      const initialMsg = `data: ${JSON.stringify({ type: "CONNECTED", timestamp: new Date().toISOString() })}\n\n`;
      controller.enqueue(encoder.encode(initialMsg));

      // Subscribe to all monitoring events
      const unsubscribe = subscribeToEvents(
        [
          EVENTS.HEARTBEAT,
          EVENTS.INCIDENT_CREATED,
          EVENTS.INCIDENT_UPDATED,
          EVENTS.DEPLOYMENT,
          EVENTS.SERVICE_STATUS,
        ],
        (channel, data) => {
          try {
            const eventPayload = {
              channel,
              payload: data,
              timestamp: new Date().toISOString(),
            };
            const msg = `data: ${JSON.stringify(eventPayload)}\n\n`;
            controller.enqueue(encoder.encode(msg));
          } catch {
            // Stream might be closed
          }
        }
      );

      // Keepalive ping every 15 seconds
      const pingInterval = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": keepalive\n\n"));
        } catch {
          clearInterval(pingInterval);
        }
      }, 15000);

      // Clean up on disconnect
      request.signal.addEventListener("abort", () => {
        clearInterval(pingInterval);
        unsubscribe();
        try {
          controller.close();
        } catch {}
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
