import "server-only";
import { createHash } from "node:crypto";
import { Resend } from "resend";
import type { NewOrder, PlacedOrder } from "@/app/_lib/orders";

const resend = new Resend(process.env.RESEND_API_KEY);

type Email = {
  to: string;
  subject: string;
  html: string;
  text: string;
  // Same key = Resend sends at most one email (safe to retry)
  idempotencyKey: string;
};

const MAX_ATTEMPTS = 3;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Resend doesn't throw on failure – it returns { error }. Retry only what can
// succeed later (network error, 429, 5xx), then throw so the caller (Better
// Auth's background task, or after() in checkout) logs it.
export async function sendEmail({ idempotencyKey, ...email }: Email) {
  for (let attempt = 1; ; attempt++) {
    const { data, error } = await resend.emails.send(
      { from: process.env.EMAIL_FROM as string, ...email },
      { idempotencyKey },
    );

    if (!error) {
      console.info(`Email sent: ${data.id} (${email.subject})`);
      return data.id;
    }

    const status = error.statusCode;
    const retryable = status === null || status === 429 || status >= 500;
    if (!retryable || attempt === MAX_ATTEMPTS) {
      throw new Error(
        `Resend ${status ?? "network"} ${error.name}: ${error.message}`,
      );
    }
    await sleep(1000 * 2 ** (attempt - 1)); // 1s, 2s
  }
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// `token` is unique per link Better Auth creates, so each sign-up / sign-in
// attempt gets its own key (hashed: the JWT is too long for a key).
export function sendVerificationEmail(
  to: string,
  name: string,
  url: string,
  token: string,
) {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(url);

  console.log("Mejl");

  return sendEmail({
    to,
    idempotencyKey: `verify-email/${createHash("sha256").update(token).digest("hex")}`,
    subject: "Potvrdite email adresu",
    text: `Zdravo ${name},\n\nPotvrdite email adresu otvaranjem ovog linka:\n${url}\n\nLink važi 1 sat. Ako niste napravili nalog, zanemarite ovaj email.`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto;line-height:1.5">
        <p>Zdravo ${safeName},</p>
        <p>Kliknite na dugme da potvrdite email adresu:</p>
        <p>
          <a href="${safeUrl}" style="display:inline-block;padding:12px 24px;background:#222;color:#fff;text-decoration:none;border-radius:6px">
            Potvrdi email
          </a>
        </p>
        <p style="font-size:13px;color:#666">
          Ako dugme ne radi, otvorite ovaj link:<br>
          <a href="${safeUrl}">${safeUrl}</a>
        </p>
        <p style="font-size:13px;color:#666">
          Link važi 1 sat. Ako niste napravili nalog, zanemarite ovaj email.
        </p>
      </div>`,
  });
}

type OrderEmail = PlacedOrder & Omit<NewOrder, "scarfIds" | "userId">;

// Tells the shop (ORDER_EMAIL_TO) about a new order. The customer's details are
// free text, so they are escaped in the html and kept out of the subject.
export function sendOrderEmail(order: OrderEmail) {
  const title = `Nova porudžbina #${order.id}`;
  const customer = `${order.name} ${order.surname}`;
  const city = `${order.postalCode} ${order.city}`;
  const scarves = order.items.map(
    ({ id, name, price }) =>
      `Šal ${name ?? "bez imena"} (#${id}): ${price} din.`,
  );

  return sendEmail({
    to: process.env.ORDER_EMAIL_TO as string,
    idempotencyKey: `new-order/${order.id}`,
    subject: `${title} – ${order.total} din.`,
    text: `${title}\n\n${customer}\n${order.address}\n${city}\nTelefon: ${order.phone}\n\n${scarves.join("\n")}\n\nUkupno: ${order.total} din.\nPlaćanje pouzećem`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto;line-height:1.5">
        <h1 style="font-size:20px">${title}</h1>
        <p>
          <strong>${escapeHtml(customer)}</strong><br>
          ${escapeHtml(order.address)}<br>
          ${escapeHtml(city)}<br>
          Telefon: ${escapeHtml(order.phone)}
        </p>
        <ul style="padding-left:20px">
          ${scarves.map((scarf) => `<li>${escapeHtml(scarf)}</li>`).join("")}
        </ul>
        <p>
          <strong>Ukupno: ${order.total} din.</strong><br>
          Plaćanje pouzećem
        </p>
      </div>`,
  });
}
