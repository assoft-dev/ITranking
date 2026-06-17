import nodemailer from "nodemailer";

type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user?: string;
  pass?: string;
  from: string;
};

function getSmtpConfig(): SmtpConfig {
  const host = (process.env.SMTP_HOST ?? "").trim();
  const port = Number(process.env.SMTP_PORT ?? "587");
  const secure = String(process.env.SMTP_SECURE ?? "false").toLowerCase() === "true";
  const user = (process.env.SMTP_USER ?? "").trim();
  const pass = (process.env.SMTP_PASS ?? "").trim();
  const from = (process.env.SMTP_FROM ?? user ?? "").trim();

  if (!host) throw new Error("SMTP_HOST não configurado.");
  if (!Number.isFinite(port) || port < 1) throw new Error("SMTP_PORT inválido.");
  if (!from) throw new Error("SMTP_FROM não configurado (ou SMTP_USER).");

  return {
    host,
    port,
    secure,
    from,
    ...(user ? { user } : {}),
    ...(pass ? { pass } : {}),
  };
}

let cachedTransporter: nodemailer.Transporter | null = null;
function getTransporter(): nodemailer.Transporter {
  if (cachedTransporter) return cachedTransporter;
  const cfg = getSmtpConfig();
  cachedTransporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: cfg.user && cfg.pass ? { user: cfg.user, pass: cfg.pass } : undefined,
  });
  return cachedTransporter;
}

function getAppPublicUrl(): string {
  return (process.env.APP_PUBLIC_URL ?? "http://localhost:5173").replace(/\/+$/g, "");
}

export function buildResetPasswordLink(token: string): string {
  const base = getAppPublicUrl();
  const url = new URL(`${base}/redefinir/confirmar`);
  url.searchParams.set("token", token);
  return url.toString();
}

export async function sendPasswordResetEmail(toEmail: string, link: string): Promise<void> {
  const cfg = getSmtpConfig();
  const transporter = getTransporter();

  const subject = "ISOFT Comercial — link para redefinir a senha";

  // Versão texto (melhora entregabilidade e evita spam em alguns provedores)
  const text = [
    "Recebemos um pedido para redefinir a senha da sua conta ISOFT Comercial.",
    "",
    "Para continuar, abra este link:",
    link,
    "",
    "Se não foi você, ignore este email. A sua senha não será alterada.",
  ].join("\n");

  // HTML simples (evita excesso de estilos e padrões comuns de spam)
  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; color: #111; line-height: 1.5;">
      <p style="margin: 0 0 12px 0;">
        Recebemos um pedido para redefinir a senha da sua conta <strong>ISOFT Comercial</strong>.
      </p>

      <p style="margin: 0 0 12px 0;">
        Para continuar, use o link abaixo:
      </p>

      <p style="margin: 0 0 12px 0;">
        <a href="${link}" target="_blank" rel="noreferrer noopener">${link}</a>
      </p>

      <p style="margin: 0 0 12px 0; color: #555;">
        Se não foi você, ignore este email. A sua senha não será alterada.
      </p>

      <hr style="border: none; border-top: 1px solid #eee; margin: 16px 0;" />
      <p style="margin: 0; font-size: 12px; color: #777;">
        ISOFT Comercial
      </p>
    </div>
  `.trim();

  await transporter.sendMail({
    from: `ISOFT Comercial <${cfg.from}>`,
    to: toEmail,
    subject,
    html,
    text,
  });
}

