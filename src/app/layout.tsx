import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OneCarNow | Conductores",
  description: "Registro y monitoreo de conductores OneCarNow.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
