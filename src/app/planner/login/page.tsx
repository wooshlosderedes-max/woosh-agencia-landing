"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Window } from "@/components/planner/Window";
import { Button } from "@/components/planner/Button";
import styles from "./login.module.css";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const configured = isSupabaseConfigured();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);

    if (signInError) {
      setError("Email o contraseña incorrectos.");
      return;
    }

    router.replace("/planner");
    router.refresh();
  }

  return (
    <div className={styles.page}>
      <Window title="Woosh! Agencia — Planificador" className={styles.card}>
        {!configured ? (
          <>
            <p className={styles.copy}>
              Todavía no hay un proyecto de Supabase conectado, así que el login está
              desactivado en este entorno de desarrollo.
            </p>
            <Button variant="primary" onClick={() => router.push("/planner")}>
              Entrar sin login (modo desarrollo) →
            </Button>
          </>
        ) : (
          <form onSubmit={handleSubmit} className={styles.form}>
            <label className={styles.label}>
              Email
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={styles.input}
              />
            </label>
            <label className={styles.label}>
              Contraseña
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={styles.input}
              />
            </label>
            {error && <p className={styles.error}>{error}</p>}
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? "Ingresando…" : "Ingresar"}
            </Button>
          </form>
        )}
      </Window>
    </div>
  );
}
