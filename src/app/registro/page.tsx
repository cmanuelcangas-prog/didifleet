"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

export default function DriverRegistration() {
  const [form, setForm] = useState({ name: "", phone: "", city: "Monterrey" });
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setIsSubmitting(true); setStatus(null);
    try {
      const response = await fetch("/api/didi/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "No fue posible completar el registro.");
      setStatus({ type: "success", text: "Registro recibido. DiDi enviará el proceso de alta a tu teléfono." });
      setForm({ name: "", phone: "", city: "Monterrey" });
    } catch (error) { setStatus({ type: "error", text: error instanceof Error ? error.message : "Error de conexión." }); }
    finally { setIsSubmitting(false); }
  }

  return (
    <main className="public-registration">
      <div className="public-topbar"><Link href="/" className="brand-mark"><span className="brand-icon">OC</span><strong>OneCarNow</strong></Link><span className="public-status"><i /> REGISTRO ABIERTO</span></div>
      <section className="registration-layout">
        <div className="registration-intro"><span className="eyebrow">INCORPORACIÓN DE CONDUCTORES</span><h1>Forma parte de nuestra flota.</h1><p>Completa tus datos y recibirás el proceso de registro de DiDi en tu teléfono. Este enlace permanece activo para nuevos conductores.</p><div className="registration-steps"><div><b>01</b><span>Comparte tus datos básicos</span></div><div><b>02</b><span>Completa tu alta en DiDi</span></div><div><b>03</b><span>Comienza a operar</span></div></div></div>
        <div className="public-form-card"><div className="card-kicker">REGISTRO DE CONDUCTOR <span>DI DI FLEET</span></div><h2>Comienza aquí</h2><p>Usa un teléfono con lada. DiDi lo utilizará para identificar tu cuenta.</p><form onSubmit={handleSubmit}><label>Nombre completo<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Ej. Carlos Ramirez" /></label><label>Teléfono con lada<input required pattern="^\+?[0-9\s-]{10,}$" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+52 81 0000 0000" /></label><label>Ciudad de operación<select value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })}><option>Monterrey</option><option>Ciudad de Mexico</option><option>Guadalajara</option><option>Aguascalientes</option></select></label>{status && <div className={`notice ${status.type}`}>{status.type === "success" ? "✓" : "!"} {status.text}</div>}<button className="primary-button" disabled={isSubmitting}>{isSubmitting ? "Enviando registro..." : "Continuar registro  →"}</button></form><div className="privacy-note"><span>◌</span> Tus datos se envían de forma segura y solo se usan para tu alta.</div></div>
      </section>
      <footer className="public-footer"><span>¿Ya tienes un registro?</span><Link href="/">Volver al centro de control →</Link></footer>
    </main>
  );
}
