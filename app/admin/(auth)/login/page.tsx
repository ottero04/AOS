"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, ArrowLeft, ShieldCheck, Smartphone } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [code, setCode] = useState("");
  const [needsCode, setNeedsCode] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, code: needsCode ? code : undefined }),
        credentials: "include",
      });

      const data = await response.json();

      if (response.ok && data.requires2fa && !data.success) {
        setNeedsCode(true);
      } else if (response.ok) {
        router.push("/admin");
        router.refresh();
      } else {
        if (data.requires2fa) setCode("");
        setError(data.error || "Credenciales invalidas");
      }
    } catch (err) {
      console.error("Auth error:", err);
      setError("Error de conexion. Intente de nuevo.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-surface">
      {/* Columna de marca */}
      <div className="relative hidden w-[44%] flex-col justify-between bg-ink-strong p-12 lg:flex">
        <Link
          href="/"
          className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg text-small font-semibold text-[#9AA8BE] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al sitio
        </Link>
        <div>
          <Logo variant="dark" size={56} withDescriptor />
          <h1 className="mt-12 text-h1 text-[#F3F6FB]">Panel de administración</h1>
          <p className="mt-4 max-w-sm text-body-lg text-[#D5DDEA]">
            Proyectos, automatizaciones, mensajes y contenido de tu página en un solo lugar.
          </p>
        </div>
        <p className="flex items-center gap-2 text-small text-[#9AA8BE]">
          <ShieldCheck className="h-4 w-4" />
          Acceso protegido con verificación en dos pasos
        </p>
      </div>

      {/* Formulario */}
      <div className="flex w-full items-center justify-center px-6 py-12 lg:w-[56%]">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <Link href="/" aria-label="Kodeia — Inicio" className="inline-block rounded-lg">
              <Logo size={40} />
            </Link>
          </div>

          <h2 className="text-h2">Iniciar sesión</h2>
          <p className="mt-2 text-ink-muted">Ingresa tus credenciales para continuar</p>

          <form onSubmit={handleSubmit} className="mt-10 space-y-6">
            <div>
              <label htmlFor="login-user" className="mb-2 block text-small font-semibold text-ink-strong">
                Usuario
              </label>
              <Input
                id="login-user"
                type="text"
                placeholder="Tu usuario"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
                className="h-12"
              />
            </div>

            <div>
              <label htmlFor="login-pass" className="mb-2 block text-small font-semibold text-ink-strong">
                Contraseña
              </label>
              <div className="relative">
                <Input
                  id="login-pass"
                  type={showPassword ? "text" : "password"}
                  placeholder="Tu contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="h-12 pr-14"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-1 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted hover:text-ink-strong"
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {needsCode && (
              <div>
                <label htmlFor="login-code" className="mb-2 flex items-center gap-2 text-small font-semibold text-ink-strong">
                  <Smartphone className="h-4 w-4" />
                  Código de verificación
                </label>
                <Input
                  id="login-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  required
                  autoFocus
                  className="h-14 text-center font-mono text-2xl tracking-[0.5em]"
                />
                <p className="mt-2 text-label text-ink-muted">
                  Abre tu app autenticadora y escribe el código de 6 dígitos.
                </p>
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-[#F2C8C4] bg-[#FDF1F0] p-4 text-small font-medium text-danger" role="alert">
                {error}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Verificando...
                </span>
              ) : (
                "Iniciar sesión"
              )}
            </Button>
          </form>

          <p className="mt-10 text-center text-label text-ink-muted">Acceso restringido para personal autorizado</p>
        </div>
      </div>
    </div>
  );
}
