
import nodemailer from "nodemailer";
import "dotenv/config";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT || 465),
  secure: process.env.SMTP_SECURE !== "false",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error("Email SMTP credentials are not configured.");
  }

  return transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
  });
};

// Booking confirmation email
export const sendBookingConfirmation = async ({
  to,
  customerName,
  event,
  booking,
}) => {
  return sendEmail({
    to,
    subject: `Booking confirmed: ${event.title}`,
    html: `
      <h2>Booking Confirmed!</h2>
      <p>Hello ${customerName},</p>
      <p>Your booking for <strong>${event.title}</strong> is confirmed.</p>
      <p>Booking reference: ${booking.bookingReference}</p>
      <p>Tickets: ${booking.numberOfTickets}</p>
      <p>Total amount: ₹${booking.totalAmount}</p>
      <p>Thank you for booking with us!</p>
    `,
  });
};

// Event update notification email
export const sendEventUpdateNotification = async ({
  recipients,
  event,
}) => {
  const results = await Promise.allSettled(
    recipients.map((recipient) =>
      sendEmail({
        to: recipient.email,
        subject: `Event update: ${event.title}`,
        html: `
          <h2>Event Updated</h2>
          <p>Hello ${recipient.name},</p>
          <p>The event <strong>${event.title}</strong> has been updated.</p>
          <p>Date: ${new Date(event.date).toLocaleString("en-IN")}</p>
          <p>Location: ${event.location}</p>
          <p>Please check the latest event details.</p>
        `,
      })
    )
  );

  return {
    sent: results.filter((result) => result.status === "fulfilled").length,
    failed: results.filter((result) => result.status === "rejected").length,
  };
};

// Password reset email
export const sendPasswordResetEmail = async ({
  to,
  customerName,
  resetLink,
}) => {
  return sendEmail({
    to,
    subject: "Reset your EventAura password",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>Password Reset Request</h2>
        <p>Hello ${customerName},</p>
        <p>We received a request to reset your EventAura account password.</p>
        <p>Click the button below to choose a new password:</p>
        <p>
          <a
            href="${resetLink}"
            style="display: inline-block; padding: 12px 20px; background: #6366f1; color: white; text-decoration: none; border-radius: 6px;"
          >
            Reset Password
          </a>
        </p>
        <p>This link expires in 15 minutes and can only be used once.</p>
        <p>If you did not request this, you can safely ignore this email.</p>
        <p>Regards,<br />EventAura Team</p>
      </div>
    `,
  });
};

// Verify SMTP connection
export const verifyEmailConnection = async () => {
  return transporter.verify();
};
