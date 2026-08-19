"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";

type User = { email: string; name?: string; role: "master" | "user"; active: boolean };

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadUsers() { const response = await fetch("/api/users", { cache: "no-store" }); const payload = await response.json(); if (response.ok) setUsers(payload.users); else setMessage(payload.error); setLoading(false); }
  useEffect(() => { queueMicrotask(() => void loadUsers()); }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setMessage(""); const response = await fetch("/api/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, name }) }); const payload = await response.json(); if (!response.ok) setMessage(payload.error); else { setUsers(payload.users); setEmail(""); setName(""); setMessage("Acceso agregado correctamente."); } }
  async function handleRemove(userEmail: string) { const response = await fetch("/api/users", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: userEmail }) }); const payload = await response.json(); if (response.ok) setUsers(payload.users); else setMessage(payload.error); }

  return <main className="users-page"><header className="users-header"><Link href="/" className="brand-mark"><span className="brand-icon">OC</span><strong>OneCarNow</strong></Link><Link className="back-link" href="/">← Volver al panel</Link></header><section className="users-content"><div><span className="eyebrow">CONTROL DE ACCESOS</span><h1>Usuarios</h1><p className="users-lead">Agrega el correo Google de cada persona que tendrá acceso al centro de control.</p></div><div className="users-layout"><section className="user-form-card"><span className="card-kicker">NUEVO ACCESO</span><h2>Autorizar usuario</h2><p>La persona podrá entrar con su cuenta de Google después de agregarla.</p><form onSubmit={handleSubmit}><label>Correo de Google<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nombre@onecarnow.com" /></label><label>Nombre (opcional)<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nombre del usuario" /></label><button className="primary-button" type="submit">Dar acceso →</button></form>{message && <div className="user-message">{message}</div>}</section><section className="users-list"><div className="users-list-heading"><h2>Accesos activos</h2><span>{users.length} usuarios</span></div>{loading ? <p className="user-empty">Cargando usuarios...</p> : users.length === 0 ? <p className="user-empty">No hay usuarios autorizados.</p> : users.map((user) => <div className="user-row" key={user.email}><div className="user-avatar">{(user.name || user.email).slice(0, 1).toUpperCase()}</div><div className="user-info"><strong>{user.name || "Sin nombre"}</strong><small>{user.email}</small></div><span className={`role-tag ${user.role}`}>{user.role === "master" ? "MASTER" : "USUARIO"}</span>{user.role !== "master" && <button className="remove-user" onClick={() => void handleRemove(user.email)} aria-label={`Eliminar ${user.email}`}>×</button>}</div>)}</section></div></section></main>;
}