import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { didiRequest } from "@/lib/didi";

export async function GET() {
  try {
    if (!(await auth())) return NextResponse.json({ error: "Sesión requerida." }, { status: 401 });
    const data = await didiRequest<{ data: { driver_list: unknown[]; count: number } }>("GET", "/openapi/fleet/cfp/driver/list?size=50&page=1");
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "No fue posible consultar DiDi." }, { status: 502 });
  }
}