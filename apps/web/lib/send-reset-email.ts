import nodemailer from "nodemailer"

// Password reset email pathanor helper.
// Gmail SMTP use kori. Dui-ta env lagbe (Vercel frontend project-e):
//   GMAIL_USER          -> je Gmail theke email jabe
//   GMAIL_APP_PASSWORD  -> oi Gmail-er App Password (normal password na)
// Value gula Rahad nije Vercel-e bosabe, chat-e kokhono na.

type ResetEmailInput = {
  email: string
  name: string
  url: string
}

export async function sendResetPasswordEmail({
  email,
  name,
  url,
}: ResetEmailInput): Promise<void> {
  const gmailUser = process.env.GMAIL_USER
  // App Password copy korle majhe space thakte pare, segula bad dei.
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.replaceAll(" ", "")

  // Env na thakle fake success dekhai na — clear error dei,
  // jate bujha jay email ashole jay nai.
  if (!gmailUser || !gmailAppPassword) {
    console.error(
      "Password reset email failed: GMAIL_USER / GMAIL_APP_PASSWORD env missing in frontend project."
    )
    throw new Error(
      "Email service is not configured yet. Please contact hello@banquora.com."
    )
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: gmailUser,
      pass: gmailAppPassword,
    },
  })

  await transporter.sendMail({
    from: `"BANQUORA" <${gmailUser}>`,
    to: email,
    subject: "Reset your BANQUORA password",
    text: [
      `Hello ${name || "there"},`,
      "",
      "We received a request to reset your BANQUORA password.",
      "Open this link to set a new password (valid for 1 hour):",
      url,
      "",
      "If you did not ask for this, you can ignore this email.",
      "",
      "BANQUORA — Where Every Event Becomes a Banquet",
    ].join("\n"),
    html: `
      <div style="font-family: Arial, sans-serif; background: #FAF5ED; padding: 32px 16px;">
        <div style="max-width: 480px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 32px;">
          <h1 style="color: #541C2C; font-size: 24px; margin: 0 0 16px;">Reset your password</h1>
          <p style="color: #444444; font-size: 14px; line-height: 1.6;">
            Hello ${name || "there"}, we received a request to reset your
            BANQUORA password. Click the button below to set a new password.
            The link is valid for 1 hour.
          </p>
          <p style="text-align: center; margin: 28px 0;">
            <a href="${url}" style="background: #541C2C; color: #FAF5ED; padding: 12px 28px; border-radius: 10px; text-decoration: none; font-weight: bold; font-size: 14px;">
              Set New Password
            </a>
          </p>
          <p style="color: #777777; font-size: 12px; line-height: 1.6;">
            If you did not ask for this, you can ignore this email.
            Your password will not change.
          </p>
        </div>
      </div>
    `,
  })
}
