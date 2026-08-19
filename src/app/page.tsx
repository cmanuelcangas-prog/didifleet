"use client";

import { useEffect, useState } from "react";
import { SignOutButton } from "@/app/components/SignOutButton";

type Driver = { customized_driver_id: string; driver_name: string; driver_phone_number: string; driver_status: string; bind_status: string; daily_status: string; reg_city: string };
const statusTone: Record<string, string> = { Approved: "status-approved", Linked: "status-approved", "Under review": "status-review", "Pending review": "status-review", Offline: "status-neutral" };

function StatusPill({ value }: { value: string }) { return <span className={`status-pill ${statusTone[value] ?? "status-neutral"}`}>{value || "Sin estado"}</span>; }

export default function Home() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [lastSync, setLastSync] = useState<Date | null>(null);

  async function loadDrivers() {
    setIsLoading(true);
    try {
      const response = await fetch("/api/didi/drivers", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "No fue posible consultar conductores.");
      setDrivers(payload.data.driver_list ?? []);
      setLastSync(new Date());
    } catch (error) { setNotice({ type: "error", text: error instanceof Error ? error.message : "Error de conexión." }); }
    finally { setIsLoading(false); }
  }

  useEffect(() => {
    queueMicrotask(() => void loadDrivers());
    const interval = window.setInterval(() => void loadDrivers(), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <main className="app-shell">
      <aside className="sidebar"><div className="brand-mark"><span className="brand-icon">OC</span><strong>OneCarNow</strong></div><div className="workspace-label">OPERACIONES / MÉXICO</div><nav className="nav-list" aria-label="Navegación principal"><a className="nav-item active" href="#drivers"><span className="nav-icon">◈</span> Conductores <b>{drivers.length || "—"}</b></a><a className="nav-item" href="#integration"><span className="nav-icon">⌁</span> Integración</a><a className="nav-item" href="/registro"><span className="nav-icon">↗</span> Link público</a></nav><div className="sidebar-footer"><div className="connection-dot"><i /> DiDi API conectada</div><p>Enlace público activo<br /><strong>/registro</strong></p></div></aside>
      <section className="content-area">
        <header className="topbar"><div><span className="eyebrow">CENTRO DE CONTROL</span><h1>Conductores</h1></div><div className="topbar-meta"><span className="live-dot" /> {lastSync ? `Última sincronización: ${lastSync.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}` : "Sincronizando..."} <button className="refresh-button" onClick={() => void loadDrivers()} aria-label="Actualizar conductores">↻</button><SignOutButton /></div></header>
        <div className="content-grid">
          <section className="drivers-panel" id="drivers"><div className="section-heading"><div><span className="eyebrow">FLEET / DRIVER LIST</span><h2>Estado de la flota</h2></div><span className="count-label">{drivers.length} registrados</span></div>{notice && <div className={`notice ${notice.type}`}>{notice.type === "success" ? "✓" : "!"} {notice.text}</div>}<div className="table-wrap"><table><thead><tr><th>Conductor</th><th>Registro DiDi</th><th>Vinculación</th><th>Actividad</th><th>Ciudad</th></tr></thead><tbody>{isLoading ? <tr><td colSpan={5} className="empty-state">Consultando DiDi...</td></tr> : drivers.length === 0 ? <tr><td colSpan={5} className="empty-state">Aún no hay conductores. Comparte el enlace público para recibir registros.</td></tr> : drivers.map((driver) => <tr key={driver.customized_driver_id}><td><strong>{driver.driver_name || "Sin nombre"}</strong><small>{driver.driver_phone_number}</small></td><td><StatusPill value={driver.driver_status} /></td><td><StatusPill value={driver.bind_status} /></td><td><StatusPill value={driver.daily_status} /></td><td>{driver.reg_city || "—"}</td></tr>)}</tbody></table></div></section>
        </div>
        <section className="integration-strip" id="integration"><div><span className="eyebrow">INTEGRACIÓN ACTIVA</span><h2>Sincronización de estados en tiempo real</h2></div><div className="integration-flow"><span className="flow-node">Tu portal</span><b>→</b><span className="flow-node">API DiDi</span><b>→</b><span className="flow-node">Callbacks</span></div></section>
      </section>
    </main>
  );
}
