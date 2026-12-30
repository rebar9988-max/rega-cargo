/**
 * The one place for public contact details. Every page, mail link and legal text reads them
 * from here.
 *
 * CONTACT_EMAIL: switch to info@rlgo.net only after a real message to that address has been
 * received (docs/operations/contact-and-email.md).
 */
export const CONTACT_EMAIL = "2233rega@gmail.com";

/** Real R&L WhatsApp number in international format ("+49…"). Empty = no WhatsApp button anywhere. */
export const WHATSAPP_NUMBER: string = "";

/** wa.me link for a valid E.164 number, otherwise null (so an empty or mistyped number shows nothing). */
export function whatsappHref(number: string = WHATSAPP_NUMBER): string | null {
  const digits = number.replace(/[\s\-().]/g, "");
  return /^\+[1-9]\d{7,14}$/.test(digits) ? `https://wa.me/${digits.slice(1)}` : null;
}
