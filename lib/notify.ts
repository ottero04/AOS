import { getSetting, hasDb } from "./db"

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)
}

export async function getNotifyEmail(): Promise<string> {
  try {
    const saved = hasDb() ? await getSetting<{ email: string }>("notifications") : null
    if (saved?.email) return saved.email
  } catch {}
  return process.env.CONTACT_TO_EMAIL || "aosoftware.contacto@gmail.com"
}

export async function sendEmailNotification(nombre: string, email: string, mensaje: string, servicio = ""): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return false
  const to = await getNotifyEmail()
  const from = process.env.CONTACT_FROM_EMAIL || "Kodeia Web <onboarding@resend.dev>"
  const fecha = new Date().toLocaleString("es-CO", { timeZone: "America/Bogota", dateStyle: "long", timeStyle: "short" })
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        ...(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? { reply_to: email } : {}),
        // El prefijo [Kodeia Web] permite filtrar en Gmail y aplicar la etiqueta automáticamente
        subject: `[Kodeia Web] Nuevo mensaje de ${nombre}${servicio ? ` · ${servicio}` : ""}`,
        text: `Nuevo mensaje desde la página web de Kodeia\n\nNombre: ${nombre}\nCorreo: ${email}\nServicio: ${servicio || "No indicado"}\nFecha: ${fecha}\n\n${mensaje}\n\nResponde directamente a este correo para contestarle.`,
        html: `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:auto;color:#24324A;background:#F6F8FB;padding:24px">
  <div style="background:#FFFFFF;border:1px solid #E1E6EF;border-radius:16px;overflow:hidden">
    <div style="padding:20px 24px;border-bottom:1px solid #E1E6EF">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr>
        <td style="background:#2450E0;border-radius:8px;width:32px;height:32px;text-align:center;color:#FFFFFF;font-weight:800;font-size:18px">K</td>
        <td style="padding-left:10px;font-size:18px;font-weight:800;color:#0B1A33">Kodeia</td>
      </tr></table>
      <div style="margin-top:12px;font-size:16px;font-weight:700;color:#0B1A33">Nuevo mensaje desde la web</div>
      <div style="color:#55627A;font-size:13px;margin-top:2px">${escapeHtml(fecha)}</div>
    </div>
    <div style="padding:24px">
      <p style="margin:0 0 6px"><strong style="color:#0B1A33">Nombre:</strong> ${escapeHtml(nombre)}</p>
      <p style="margin:0 0 6px"><strong style="color:#0B1A33">Correo:</strong> ${escapeHtml(email)}</p>
      <p style="margin:0 0 18px"><strong style="color:#0B1A33">Servicio:</strong> ${escapeHtml(servicio || "No indicado")}</p>
      <div style="background:#F6F8FB;border:1px solid #E1E6EF;border-radius:10px;padding:16px;white-space:pre-wrap;line-height:1.5">${escapeHtml(mensaje)}</div>
      <p style="color:#55627A;font-size:13px;margin:20px 0 0">Responde directamente a este correo para contestarle a ${escapeHtml(nombre)}.</p>
    </div>
  </div>
</div>`,
      }),
    })
    if (!res.ok) {
      console.error("Resend error", res.status, await res.text())
      return false
    }
    return true
  } catch (e) {
    console.error("Resend error", e)
    return false
  }
}

