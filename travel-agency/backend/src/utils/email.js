import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

export const sendResetEmail = async (email, resetLink) => {
  // FOR TESTING: Just log it to the console
  console.log(`\n🔐 PASSWORD RESET LINK FOR ${email}:\n${resetLink}\n`);

  /* 
  // LATER: Uncomment this block to send real emails
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  await transporter.sendMail({
    from: '"Laxminath Travels" <no-reply@laxminath.com>',
    to: email,
    subject: "Password Reset Request",
    html: `<p>Click <a href="${resetLink}">here</a> to reset your password. Link expires in 15 minutes.</p>`,
  });
  */
};