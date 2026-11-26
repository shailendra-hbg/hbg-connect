import "server-only";

/* Sends an email through the HBG mail API (api.hbg-tech.com/send-mail), the Node version of the PHP cURL call:
   a multipart POST of from / to / subject / message with the Authorization header. */

export type MailResult = { ok: true } | { ok: false; error: string };

export async function sendMail(to: string, subject: string, html: string): Promise<MailResult> {
  const url = process.env.MAIL_API_URL, key = process.env.MAIL_API_KEY;
  if (!url || !key) return { ok: false, error: "Mail API is not configured (MAIL_API_URL / MAIL_API_KEY)." };
  const form = new FormData();
  form.set("from", process.env.MAIL_FROM || "no-reply@highbeamglobal.ae");
  form.set("to", to);
  form.set("subject", subject);
  form.set("message", html);
  try {
    const res = await fetch(url, { method: "POST", headers: { Authorization: key }, body: form, redirect: "follow", signal: AbortSignal.timeout(30_000) });
    const body = await res.text();
    if (!res.ok) {
      console.error(`Mail API failed. HTTP ${res.status} | Response: ${body.slice(0, 500)}`);
      return { ok: false, error: `Mail API returned HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`Mail API request error: ${msg}`);
    return { ok: false, error: msg };
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** simple branded email body with one button */
export function mailLayout(o: { heading: string; intro: string; button: string; link: string; footer: string }) {
  return `<!doctype html><html><body style="margin:0;background:#f4f6f9;font-family:Arial,Helvetica,sans-serif;color:#212529">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden">
<tr><td style="background:#202654;padding:18px 24px;color:#f5c518;font-size:20px;font-weight:bold">HBG Connect</td></tr>
<tr><td style="padding:24px"><h1 style="margin:0 0 12px;font-size:18px;color:#202654">${esc(o.heading)}</h1>
<p style="margin:0 0 20px;font-size:14px;line-height:1.5">${esc(o.intro)}</p>
<p style="margin:0 0 20px"><a href="${esc(o.link)}" style="display:inline-block;background:#202654;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:6px;font-size:14px">${esc(o.button)}</a></p>
<p style="margin:0 0 8px;font-size:12px;color:#6c757d">If the button does not work, copy this link into your browser:<br><a href="${esc(o.link)}" style="color:#202654;word-break:break-all">${esc(o.link)}</a></p>
<p style="margin:16px 0 0;font-size:12px;color:#6c757d">${esc(o.footer)}</p></td></tr></table></td></tr></table></body></html>`;
}
