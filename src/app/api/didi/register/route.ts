import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { didiRequest } from "@/lib/didi";

export async function POST(request: Request) {
  try {
    const input = await request.json() as { name?: string; phone?: string; city?: string };
    const phone = input.phone?.replace(/[\s-]/g, "");
    if (!input.name?.trim() || !phone || phone.length < 10) return NextResponse.json({ error: "Nombre y teléfono válido son obligatorios." }, { status: 400 });
    const customizedDriverId = `didi-${randomUUID()}`;
    await didiRequest("POST", "/openapi/fleet/cfp/driver/bindDriver", { driver_phone_number: phone, strategy_type: 1, customized_driver_id: customizedDriverId });
    return NextResponse.json({ ok: true, customized_driver_id: customizedDriverId, name: input.name.trim(), city: input.city });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "No fue posible registrar al conductor en DiDi." }, { status: 502 });
  }
}