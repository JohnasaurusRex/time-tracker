import nodemailer from "nodemailer";

export async function sendInvoiceEmail(invoiceText: string) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"${process.env.YOUR_NAME}" <${process.env.EMAIL_USER}>`,
    to: process.env.EMAIL_TO,
    subject: "Biweekly Invoice - Time Tracker",
    text: invoiceText,
  });
}