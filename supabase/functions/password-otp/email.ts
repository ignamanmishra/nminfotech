// The reset-code email. Tables and inline styles only, and no remote images, so Gmail and Outlook
// show it the same way even when images are blocked.
const SUPPORT = 'info@namanmishra.in';
const SITE = 'https://digikhojindia.online';
const FONT = "'Segoe UI',Helvetica,Arial,sans-serif";

export function codeEmail(code: string, minutes: number): string {
  const digits = [...code]
    .map(
      (digit) =>
        `<td style="padding:0 3px;"><div style="width:40px;line-height:54px;border:2px solid #C7D2FE;border-radius:12px;background-color:#F5F3FF;color:#4338CA;font-family:Consolas,'Courier New',monospace;font-size:28px;font-weight:bold;text-align:center;">${digit}</div></td>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background-color:#EEF0FB;">
<div style="display:none;max-height:0;overflow:hidden;">Your RIAVRA password reset code. It works for ${minutes} minutes.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#EEF0FB">
<tr><td align="center" style="padding:28px 12px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:480px;background-color:#FFFFFF;border-radius:20px;overflow:hidden;">
    <tr><td align="center" bgcolor="#4F46E5" style="background-color:#4F46E5;background-image:linear-gradient(120deg,#4F46E5,#7C3AED,#DB2777);padding:30px 24px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td align="center" width="46" height="46" bgcolor="#FFFFFF" style="border-radius:12px;color:#4F46E5;font-family:${FONT};font-size:28px;font-weight:bold;">R</td>
        <td style="padding-left:12px;font-family:${FONT};text-align:left;">
          <div style="font-size:21px;font-weight:bold;letter-spacing:1px;color:#FFFFFF;">RIAVRA</div>
          <div style="font-size:12px;color:#E0E7FF;">Automation Cloud</div>
        </td>
      </tr></table>
    </td></tr>
    <tr><td align="center" style="padding:30px 20px 6px;font-family:${FONT};">
      <div style="font-size:22px;font-weight:bold;color:#0F172A;">Reset your password</div>
      <div style="font-size:14px;line-height:22px;color:#475569;padding-top:8px;">Type this 6-digit code on the password page.</div>
    </td></tr>
    <tr><td align="center" style="padding:18px 8px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${digits}</tr></table>
    </td></tr>
    <tr><td align="center" style="padding:0 24px;font-family:${FONT};font-size:13px;line-height:20px;color:#64748B;">
      Valid for <strong style="color:#0F172A;">${minutes} minutes</strong>. Only the newest code works.
    </td></tr>
    <tr><td style="padding:22px 24px 28px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="background-color:#FFF7ED;border-left:4px solid #F97316;border-radius:8px;padding:12px 14px;font-family:${FONT};font-size:13px;line-height:20px;color:#9A3412;">
          Do not share this code with anyone. If you did not ask for it, ignore this email and your password stays the same.
        </td>
      </tr></table>
    </td></tr>
    <tr><td align="center" bgcolor="#F8FAFC" style="background-color:#F8FAFC;border-top:1px solid #E2E8F0;padding:16px 20px;font-family:${FONT};font-size:12px;line-height:19px;color:#64748B;">
      <a href="${SITE}" style="color:#4F46E5;font-weight:bold;text-decoration:none;">digikhojindia.online</a> &middot; ${SUPPORT}<br>Founder: Naman Mishra
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}
