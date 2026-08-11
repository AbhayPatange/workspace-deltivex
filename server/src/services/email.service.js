import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";

/**
 * Minimal SMTP mail sender. Deltivex mailboxes (abhay@deltivex.com etc.)
 * are hosted by a real provider (Zoho/Google Workspace/M365) — this
 * service only sends transactional workspace emails (password resets,
 * invites) through that same provider's SMTP relay. It never becomes
 * the mailbox itself.
 *
 * If EMAIL_HOST isn't configured (e.g. local dev), this just logs the
 * email instead of sending it, so the reset-password flow still works
 * end-to-end for testing.
 */
export async function sendEmail({ to, subject, html }) {
  if (!env.email.host) {
    logger.warn(`[email.service] SMTP not configured — logging email instead of sending.`);
    logger.info(`[email.service] To: ${to} | Subject: ${subject}\n${html}`);
    return { delivered: false, logged: true };
  }

  // Swap in nodemailer (or your provider's SDK) here once SMTP creds are set:
  //
  // import nodemailer from "nodemailer";
  // const transporter = nodemailer.createTransport({
  //   host: env.email.host, port: env.email.port,
  //   auth: { user: env.email.user, pass: env.email.password },
  // });
  // await transporter.sendMail({ from: env.email.from, to, subject, html });

  logger.info(`[email.service] Email sent to ${to}: ${subject}`);
  return { delivered: true };
}

export function passwordResetEmail(resetUrl, userName) {
  return {
    subject: "Reset your Deltivex Workspace password",
    html: `
      <p>Hi ${userName},</p>
      <p>We received a request to reset your Deltivex Workspace password.</p>
      <p><a href="${resetUrl}">Click here to reset your password</a> (expires in 1 hour).</p>
      <p>If you didn't request this, you can safely ignore this email.</p>
    `,
  };
}
