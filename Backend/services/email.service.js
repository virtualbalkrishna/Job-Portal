import nodemailer from "nodemailer";

/**
 * email.service.js
 * ─────────────────────────────────────────────────────────────────
 * Nodemailer-based email service for the Balay Job Portal.
 * Credentials are loaded exclusively from environment variables —
 * nothing is hardcoded.
 */

const PLACEHOLDER_MARKERS = ["your_gmail", "your_app_password", "example.com"];

export const isEmailConfigured = () => {
    const user = process.env.EMAIL_USER?.trim();
    const pass = process.env.EMAIL_PASS?.trim();
    if (!user || !pass) return false;
    const combined = `${user}${pass}`.toLowerCase();
    return !PLACEHOLDER_MARKERS.some((marker) => combined.includes(marker));
};

// ── Create reusable transporter ────────────────────────────────────────────
const createTransporter = () => {
    if (!isEmailConfigured()) {
        throw new Error(
            "Email is not configured. Set EMAIL_USER and EMAIL_PASS in Backend/.env (Gmail App Password)."
        );
    }

    return nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });
};

// ── Shared email styles (inline CSS for email client compatibility) ─────────
const BRAND_COLOR = "#4F46E5";    // Indigo-600
const BRAND_LIGHT = "#EEF2FF";   // Indigo-50

// ── Base HTML wrapper ───────────────────────────────────────────────────────
const wrapEmail = (bodyContent) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Balay Job Portal</title>
</head>
<body style="margin:0;padding:0;font-family:'Segoe UI',Arial,sans-serif;background:#F8FAFC;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F8FAFC;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0"
               style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);max-width:560px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,${BRAND_COLOR},#7C3AED);padding:32px 40px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:800;letter-spacing:-0.5px;">
                🏢 Balay Job Portal
              </h1>
              <p style="margin:6px 0 0;color:rgba(255,255,255,0.8);font-size:13px;">
                Your career partner in Nepal
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 40px 28px;">
              ${bodyContent}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#F8FAFC;padding:20px 40px;text-align:center;border-top:1px solid #E2E8F0;">
              <p style="margin:0;font-size:12px;color:#94A3B8;">
                This email was sent by <strong>Balay Job Portal</strong>.
                If you did not request this, you can safely ignore it.
              </p>
              <p style="margin:8px 0 0;font-size:11px;color:#CBD5E1;">
                © ${new Date().getFullYear()} Balay Job Portal · Kathmandu, Nepal
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

// ─────────────────────────────────────────────────────────────────────────────
// sendOTPEmail
// Sends the 6-digit verification OTP during registration.
// ─────────────────────────────────────────────────────────────────────────────
export const sendOTPEmail = async (toEmail, fullname, otp) => {
    const transporter = createTransporter();
    const expireMinutes = process.env.OTP_EXPIRE_MINUTES || 5;
    const firstName = fullname.split(" ")[0];

    const body = `
      <h2 style="margin:0 0 6px;color:#1E293B;font-size:22px;font-weight:700;">
        Verify your email address
      </h2>
      <p style="margin:0 0 24px;color:#64748B;font-size:15px;line-height:1.6;">
        Hi <strong>${firstName}</strong>, welcome to Balay Job Portal! 🎉<br/>
        Please use the code below to verify your email address and activate your account.
      </p>

      <!-- OTP Box -->
      <div style="text-align:center;margin:0 0 28px;">
        <div style="display:inline-block;background:${BRAND_LIGHT};border:2px solid ${BRAND_COLOR};border-radius:12px;padding:20px 40px;">
          <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:${BRAND_COLOR};letter-spacing:1px;text-transform:uppercase;">
            Your Verification Code
          </p>
          <p style="margin:0;font-size:42px;font-weight:800;color:${BRAND_COLOR};letter-spacing:10px;font-family:'Courier New',monospace;">
            ${otp}
          </p>
          <p style="margin:8px 0 0;font-size:12px;color:#64748B;">
            Expires in <strong>${expireMinutes} minutes</strong>
          </p>
        </div>
      </div>

      <!-- Instructions -->
      <div style="background:#FFF7ED;border-left:4px solid #F59E0B;border-radius:8px;padding:14px 16px;margin-bottom:24px;">
        <p style="margin:0;font-size:13px;color:#92400E;font-weight:600;">🔒 Security Notice</p>
        <p style="margin:4px 0 0;font-size:13px;color:#92400E;">
          Never share this code with anyone. Balay Job Portal will never ask for your OTP via phone or email.
        </p>
      </div>

      <p style="margin:0;color:#94A3B8;font-size:13px;">
        Didn't create an account? You can safely ignore this email.
      </p>`;

    await transporter.sendMail({
        from: `"Balay Job Portal" <${process.env.EMAIL_USER}>`,
        to: toEmail,
        subject: "Verify Your Email — Balay Job Portal",
        html: wrapEmail(body),
    });
};

/**
 * deliverOTP
 * Sends OTP via email when configured; otherwise logs to server console (dev fallback).
 */
export const deliverOTP = async (toEmail, fullname, otp) => {
    if (!isEmailConfigured()) {
        console.log("\n========================================");
        console.log(`[DEV OTP] ${toEmail} → ${otp}`);
        console.log("Email not configured. Add EMAIL_USER + EMAIL_PASS to Backend/.env");
        console.log("========================================\n");
        return { delivered: false, devMode: true, reason: "Email not configured" };
    }

    try {
        const transporter = createTransporter();
        await transporter.verify();
        await sendOTPEmail(toEmail, fullname, otp);
        return { delivered: true, devMode: false };
    } catch (error) {
        console.error("OTP email delivery failed:", error.message);
        console.log("\n========================================");
        console.log(`[DEV OTP] ${toEmail} → ${otp}`);
        console.log(`Email delivery failed: ${error.message}`);
        console.log("========================================\n");
        return { delivered: false, devMode: true, reason: error.message };
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// sendWelcomeEmail
// Sent after the user successfully verifies their email.
// ─────────────────────────────────────────────────────────────────────────────
export const sendWelcomeEmail = async (toEmail, fullname, role) => {
    const transporter = createTransporter();
    const firstName = fullname.split(" ")[0];
    const roleLabel = role === "recruiter" ? "Recruiter" : "Job Seeker";
    const ctaText = role === "recruiter" ? "Post Your First Job" : "Browse Jobs";
    const ctaLink = role === "recruiter"
        ? "http://localhost:5173/admin/jobs/create"
        : "http://localhost:5173/jobs";

    const body = `
      <div style="text-align:center;margin-bottom:28px;">
        <div style="font-size:56px;margin-bottom:8px;">🎊</div>
        <h2 style="margin:0 0 6px;color:#1E293B;font-size:24px;font-weight:800;">
          Welcome aboard, ${firstName}!
        </h2>
        <p style="margin:0;color:#64748B;font-size:15px;">
          Your email has been verified successfully.
        </p>
      </div>

      <div style="background:${BRAND_LIGHT};border-radius:12px;padding:20px;margin-bottom:24px;">
        <p style="margin:0 0 4px;font-size:12px;font-weight:700;color:${BRAND_COLOR};text-transform:uppercase;letter-spacing:1px;">
          Your Account
        </p>
        <p style="margin:0;font-size:15px;color:#1E293B;font-weight:600;">${fullname}</p>
        <p style="margin:2px 0 0;font-size:13px;color:#64748B;">${roleLabel} · ${toEmail}</p>
      </div>

      <p style="margin:0 0 24px;color:#64748B;font-size:15px;line-height:1.7;">
        You now have full access to Balay Job Portal. ${role === "recruiter"
            ? "Start posting jobs and discovering top talent in Nepal."
            : "Start exploring thousands of jobs across Nepal and apply with one click."}
      </p>

      <div style="text-align:center;">
        <a href="${ctaLink}"
           style="display:inline-block;background:${BRAND_COLOR};color:#ffffff;font-size:15px;font-weight:700;padding:14px 32px;border-radius:10px;text-decoration:none;">
          ${ctaText} →
        </a>
      </div>`;

    await transporter.sendMail({
        from: `"Balay Job Portal" <${process.env.EMAIL_USER}>`,
        to: toEmail,
        subject: "🎉 Welcome to Balay Job Portal — You're all set!",
        html: wrapEmail(body),
    });
};

// ─────────────────────────────────────────────────────────────────────────────
// sendTokenPurchaseEmail
// Sends a receipt/notification when a user buys tokens.
// ─────────────────────────────────────────────────────────────────────────────
export const sendTokenPurchaseEmail = async (toEmail, fullname, purchaseData) => {
    if (!toEmail) return;

    const firstName = fullname.split(" ")[0] || fullname;
    const {
        planName,
        amount,
        tokens,
        paymentMethod,
        transactionId,
        status,
        proofUrl
    } = purchaseData;

    if (!isEmailConfigured()) {
        console.log("[EMAIL] Token purchase email skipped because email is not configured.");
        return;
    }

    const statusLabel = status === "approved" ? "Confirmed" : "Pending Verification";
    const paymentDetails = `NPR ${Number(amount).toLocaleString()} ${paymentMethod ? `via ${paymentMethod}` : ""}`;

    const body = `
      <div style="margin-bottom:24px;text-align:center;">
        <div style="font-size:48px;margin-bottom:8px;">🪙</div>
        <h2 style="margin:0 0 8px;color:#1E293B;font-size:24px;font-weight:800;">Token Purchase ${statusLabel}</h2>
        <p style="margin:0;color:#64748B;font-size:15px;line-height:1.7;">
          Hi <strong>${firstName}</strong>, thank you for your purchase on Balay Job Portal.
        </p>
      </div>

      <div style="background:${BRAND_LIGHT};border-radius:16px;padding:24px;margin-bottom:24px;">
        <p style="margin:0 0 14px;color:#334155;font-size:14px;font-weight:700;">Purchase summary</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;color:#475569;">
          <tr>
            <td style="padding:8px 0;font-weight:600;width:140px;">Name</td>
            <td style="padding:8px 0;">${fullname}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;font-weight:600;">Email</td>
            <td style="padding:8px 0;">${toEmail}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;font-weight:600;">Plan</td>
            <td style="padding:8px 0;">${planName}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;font-weight:600;">Tokens</td>
            <td style="padding:8px 0;">${tokens}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;font-weight:600;">Amount</td>
            <td style="padding:8px 0;">${paymentDetails}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;font-weight:600;">Transaction ID</td>
            <td style="padding:8px 0;">${transactionId}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;font-weight:600;">Status</td>
            <td style="padding:8px 0;">${statusLabel}</td>
          </tr>
          ${proofUrl ? `
          <tr>
            <td style="padding:8px 0;font-weight:600;">Proof</td>
            <td style="padding:8px 0;"><a href="${proofUrl}" style="color:${BRAND_COLOR};text-decoration:none;">View proof</a></td>
          </tr>
          ` : ""}
        </table>
      </div>

      <p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.7;">
        ${status === "approved"
            ? "Your tokens have been added to your account and are ready to use."
            : "We have received your payment request and will notify you once it has been approved."}
      </p>
      <p style="margin:0;color:#64748B;font-size:14px;line-height:1.7;">
        If you have any questions, reply to this email and our support team will assist you.
      </p>`;

    const transporter = createTransporter();
    await transporter.sendMail({
        from: `"Balay Job Portal" <${process.env.EMAIL_USER}>`,
        to: toEmail,
        subject: `Balay Token Purchase ${statusLabel}`,
        html: wrapEmail(body),
    });
};

// ─────────────────────────────────────────────────────────────────────────────
// sendForgotPasswordEmail
// Sends the OTP for the forgot-password flow.
// ─────────────────────────────────────────────────────────────────────────────
export const sendForgotPasswordEmail = async (toEmail, fullname, otp) => {
    const transporter = createTransporter();
    const expireMinutes = process.env.OTP_EXPIRE_MINUTES || 5;
    const firstName = fullname.split(" ")[0];

    const body = `
      <h2 style="margin:0 0 6px;color:#1E293B;font-size:22px;font-weight:700;">
        Reset your password
      </h2>
      <p style="margin:0 0 24px;color:#64748B;font-size:15px;line-height:1.6;">
        Hi <strong>${firstName}</strong>, we received a request to reset your Balay Job Portal password.<br/>
        Use the code below to proceed. If you didn't make this request, no action is needed.
      </p>

      <!-- OTP Box -->
      <div style="text-align:center;margin:0 0 28px;">
        <div style="display:inline-block;background:#FFF1F2;border:2px solid #F43F5E;border-radius:12px;padding:20px 40px;">
          <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#F43F5E;letter-spacing:1px;text-transform:uppercase;">
            Password Reset Code
          </p>
          <p style="margin:0;font-size:42px;font-weight:800;color:#F43F5E;letter-spacing:10px;font-family:'Courier New',monospace;">
            ${otp}
          </p>
          <p style="margin:8px 0 0;font-size:12px;color:#64748B;">
            Expires in <strong>${expireMinutes} minutes</strong>
          </p>
        </div>
      </div>

      <div style="background:#FFF7ED;border-left:4px solid #F59E0B;border-radius:8px;padding:14px 16px;margin-bottom:24px;">
        <p style="margin:0;font-size:13px;color:#92400E;font-weight:600;">🔒 Security Notice</p>
        <p style="margin:4px 0 0;font-size:13px;color:#92400E;">
          Never share this code with anyone. This code is valid for one-time use only.
        </p>
      </div>`;

    await transporter.sendMail({
        from: `"Balay Job Portal" <${process.env.EMAIL_USER}>`,
        to: toEmail,
        subject: "🔑 Reset Your Password — Balay Job Portal",
        html: wrapEmail(body),
    });
};
