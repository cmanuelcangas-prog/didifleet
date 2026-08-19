import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type DidiEvent = { event_id: string; event_type: string; call_time_stamp: number; event_data: unknown; received_at: string };
const eventsFile = path.join(process.cwd(), "data", "didi-events.json");

export async function saveDidiEvent(event: DidiEvent) {
  let events: DidiEvent[] = [];
  try { events = JSON.parse(await readFile(eventsFile, "utf8")) as DidiEvent[]; } catch { /* The file is created below. */ }
  if (events.some((item) => item.event_id === event.event_id)) return false;
  events.unshift(event);
  await mkdir(path.dirname(eventsFile), { recursive: true });
  await writeFile(eventsFile, `${JSON.stringify(events.slice(0, 500), null, 2)}\n`, "utf8");
  return true;
}