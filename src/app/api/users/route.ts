import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { addUser, getUsers, isMasterEmail, removeUser } from "@/lib/users";

async function requireMaster() {
  const session = await auth();
  if (!isMasterEmail(session?.user?.email)) throw new Error("Acceso master requerido.");
}

export async function GET() {
  try { await requireMaster(); return NextResponse.json({ users: await getUsers() }); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "No autorizado." }, { status: 403 }); }
}

export async function POST(request: Request) {
  try {
    await requireMaster();
    const input = await request.json() as { email?: string; name?: string };
    if (!input.email?.includes("@")) return NextResponse.json({ error: "Escribe un correo de Google válido." }, { status: 400 });
    return NextResponse.json({ users: await addUser(input.email, input.name) });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "No autorizado." }, { status: 403 }); }
}

export async function DELETE(request: Request) {
  try {
    await requireMaster();
    const input = await request.json() as { email?: string };
    if (!input.email) return NextResponse.json({ error: "Falta el correo." }, { status: 400 });
    return NextResponse.json({ users: await removeUser(input.email) });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "No autorizado." }, { status: 403 }); }
}