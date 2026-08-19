import { NextResponse } from "next/server";
import { verifyCallback } from "@/lib/didi";
import { saveDidiEvent } from "@/lib/didi-events";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.text();
  if (!verifyCallback(body, request.headers.get("authorization"))) return NextResponse.json({ error: "Firma inválida." }, { status: 401 });
  let event: { event_id?: string; call_time_stamp?: number; event_type?: string; event_data?: unknown };
  try { event = JSON.parse(body); } catch { return NextResponse.json({ error: "JSON inválido." }, { status: 400 }); }
  if (!event.event_id || !event.event_type) return NextResponse.json({ error: "Faltan event_id o event_type." }, { status: 400 });
  const stored = await saveDidiEvent({ event_id: event.event_id, call_time_stamp: event.call_time_stamp ?? Date.now(), event_type: event.event_type, event_data: event.event_data, received_at: new Date().toISOString() });
  console.info("DiDi callback recibido", { eventId: event.event_id, eventType: event.event_type, stored });
  return NextResponse.json({ errno: 0, msg: "success", data: { result: true } });
}