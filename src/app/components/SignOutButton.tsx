"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return <button className="signout-button" onClick={() => void signOut({ callbackUrl: "/login" })}>Cerrar sesión</button>;
}