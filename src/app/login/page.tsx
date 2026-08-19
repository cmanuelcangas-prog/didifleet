import { signIn } from "@/auth";

export default function LoginPage() {
  return (
    <main className="login-page">
      <div className="login-brand"><span className="brand-icon">OC</span><strong>OneCarNow</strong></div>
      <section className="login-card">
        <span className="eyebrow">CENTRO DE CONTROL</span>
        <h1>Inicia sesión</h1>
        <p>Accede al monitoreo de conductores y la integración con DiDi.</p>
        <form action={async () => { "use server"; await signIn("google", { redirectTo: "/" }); }}>
          <button className="google-button" type="submit"><span className="google-mark">G</span> Continuar con Google <b>→</b></button>
        </form>
        <small>Solo usuarios autorizados de OneCarNow.</small>
      </section>
      <a className="login-public-link" href="/registro">¿Eres conductor? Regístrate aquí →</a>
    </main>
  );
}