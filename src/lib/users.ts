import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type FleetUser = { email: string; name?: string; role: "master" | "user"; active: boolean; createdAt: string };
const usersFile = path.join(process.cwd(), "data", "users.json");

function normalize(email: string) { return email.trim().toLowerCase(); }

export async function getUsers(): Promise<FleetUser[]> {
  try { return JSON.parse(await readFile(usersFile, "utf8")) as FleetUser[]; }
  catch { return []; }
}

export async function saveUsers(users: FleetUser[]) {
  await mkdir(path.dirname(usersFile), { recursive: true });
  await writeFile(usersFile, `${JSON.stringify(users, null, 2)}\n`, "utf8");
}

export async function isAllowedEmail(email: string) {
  const users = await getUsers();
  return users.some((user) => user.active && user.email === normalize(email));
}

export function isMasterEmail(email?: string | null) {
  if (!email) return false;
  return (process.env.AUTH_ADMIN_EMAILS ?? "").split(",").map(normalize).includes(normalize(email));
}

export async function addUser(email: string, name?: string) {
  const normalizedEmail = normalize(email);
  const users = await getUsers();
  const existing = users.find((user) => user.email === normalizedEmail);
  if (existing) { existing.active = true; if (name?.trim()) existing.name = name.trim(); }
  else users.push({ email: normalizedEmail, name: name?.trim(), role: "user", active: true, createdAt: new Date().toISOString() });
  await saveUsers(users);
  return users;
}

export async function removeUser(email: string) {
  const normalizedEmail = normalize(email);
  const users = await getUsers();
  const target = users.find((user) => user.email === normalizedEmail);
  if (target?.role === "master") throw new Error("El usuario master no se puede eliminar.");
  await saveUsers(users.filter((user) => user.email !== normalizedEmail));
  return getUsers();
}