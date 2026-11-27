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

/** the HBG email template (header logo, one button, link fallback, note, sign-off and the HBG footer) */
export function mailLayout(o: { firstName: string; heading: string; intro: string; button: string; link: string; footer: string }) {
  /* email clients need a public image URL; MAIL_LOGO_URL overrides the app's own /logo.png */
  const logo = process.env.MAIL_LOGO_URL || `${(process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "")}/logo.png`;
  return `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:0;background-color:#f4f6f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1a2236;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6f9;padding:40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(20,30,60,0.06);">
          <tr>
            <td style="background:#6b499d;padding:15px 40px;" align="center">
              <a href="https://www.hbgknowledge.com/">
                <img align="center" border="0" src="${esc(logo)}" alt="HBG Connect" title="HBG Connect" style="outline:none;text-decoration:none;-ms-interpolation-mode:bicubic;clear:both;display:inline-block !important;border:none;height:auto;float:none;width:100%;max-width:180px;" width="180"/>
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 40px 8px 40px;">
              <p style="margin:0 0 13px;color:#5b6577;font-size:15px;line-height:1.6;">Dear ${esc(o.firstName)},</p>
              <p style="margin:0 0 13px;color:#5b6577;font-size:15px;line-height:1.6;"><b>${esc(o.heading)}</b></p>
              <p style="margin:0 0 13px;color:#3d465c;font-size:15px;line-height:1.7;">${esc(o.intro)}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:0px 40px 8px 40px;">
              <!--[if mso]>
                <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word"
                href="${esc(o.link)}" style="height:48px;v-text-anchor:middle;width:200px;" arcsize="10%" stroke="f" fillcolor="#6b499d">
                <w:anchorlock/>
                <center style="color:#ffffff;font-size:15px;">${esc(o.button)}</center>
                </v:roundrect>
              <![endif]-->
              <!--[if !mso]><!-->
              <a href="${esc(o.link)}" target="_blank" style="display:inline-block;background:#6b499d;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-size:15px;font-weight:600;box-shadow:0 4px 12px rgba(23,105,224,0.25);">${esc(o.button)}</a>
              <!--<![endif]-->
            </td>
          </tr>
          <tr>
            <td style="padding:15px 40px 8px 40px;">
              <p style="margin:0px;color:#3d465c;font-size:15px;line-height:1.7;">If the button does not work, copy this link into your browser:</p>
              <p style="margin:0 0 13px;color:#3d465c;font-size:15px;line-height:1.7;"><a href="${esc(o.link)}" style="color:#202654;word-break:break-all">${esc(o.link)}</a></p>
              <p style="margin:0 0 13px;color:#3d465c;font-size:15px;line-height:1.7;"><strong>Note:</strong> ${esc(o.footer)}</p>
              <p style="margin:0 0 13px;color:#3d465c;font-size:15px;line-height:1.7;">If you have any questions or require assistance, please feel free to contact our team at <a href="mailto:info@highbeamglobal.com">info@highbeamglobal.com</a></p>
            </td>
          </tr>
          <tr>
            <td style="padding:4px 40px 30px 40px;">
              <p style="margin:24px 0 0 0;font-size:15px;color:#0b1733;">Warm Regards,</p>
              <p style="margin:4px 0 0 0;font-size:15px;font-weight:600;color:#0b1733;">HBG Team</p>
            </td>
          </tr>
          <tr>
            <td bgcolor="#e7e2ef" style="padding:20px 40px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:#000000;text-align:center;background-color:#e7e2ef;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" align="center">
                <tr>
                  <td align="center" style="padding:0px 0 10px;">
                    <a href="https://www.hbgknowledge.com/"><img align="center" border="0" src="${esc(logo)}" alt="HBG Connect" title="HBG Connect" style="outline:none;text-decoration:none;-ms-interpolation-mode:bicubic;clear:both;display:inline-block !important;border:none;height:auto;float:none;width:100%;max-width:180px;" width="180"/></a>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding:10px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
                      <tr>
                        <td style="padding-right:15px;"><a href="https://www.facebook.com/hbgknowledge/" target="_blank"><img src="https://www.hbginsights.com/assets/sales_emailer_img/facebook.png" alt="Facebook" style="display:block;border:0;"></a></td>
                        <td style="padding-right:15px;"><a href="https://www.linkedin.com/company/high-beam-global/" target="_blank"><img src="https://www.hbginsights.com/assets/sales_emailer_img/linkedin.png" alt="LinkedIn" style="display:block;border:0;"></a></td>
                        <td><a href="https://twitter.com/hbgknowledgehub" target="_blank"><img src="https://www.hbginsights.com/assets/sales_emailer_img/twitter.png" alt="X" style="display:block;border:0;"></a></td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#5b6577;">
                    Want to change which emails you receive from us? You can update your preferences or unsubscribe <a href="https://docs.google.com/forms/d/e/1FAIpQLSfhJb-C2YcvuSn_834vfa5e60B8A2NE_MrnaNRfmv5vCSvs8Q/viewform" target="_blank" style="color:#6b499d;text-decoration:underline;">here</a>. You can view our privacy policy <a href="https://www.hbgknowledge.com/privacy-policy" target="_blank" style="color:#6b499d;text-decoration:underline;">here</a>.<br><br>
                    <span style="color:#545454;font-size:12px;">103, Udyog Vihar Phase 1, Sector 20, Gurugram, Haryana 122016</span><br>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
