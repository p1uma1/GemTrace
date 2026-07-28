export class EmailService {
  private transporter: any = null;

  constructor() {
    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      try {
        const nodemailer = require("nodemailer");
        this.transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: process.env.SMTP_SECURE === "true",
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });
      } catch {
        console.warn("⚠️ [EmailService] nodemailer not installed. Email notifications will log to console.");
      }
    }
  }

  async sendApplicationApprovedEmail(to: string, name: string, participantCode: string, comment?: string) {
    const subject = "🎉 Your GemTrace Application Has Been Approved!";
    const text = `Hello ${name},\n\n` +
      `Great news! Your GemTrace participant application (${participantCode}) has been reviewed and APPROVED by our compliance team.\n\n` +
      (comment ? `Reviewer Comment: ${comment}\n\n` : "") +
      `You can now access your dashboard and explore all platform features:\n` +
      `http://localhost:5173/dashboard\n\n` +
      `Best regards,\n` +
      `The GemTrace Compliance Team`;

    const html = `
      <div style="font-family: Arial, sans-serif; color: #1A1A1A; max-width: 600px; margin: 0 auto; border: 1px solid #E5E5E5; border-radius: 8px; padding: 32px; background: #FAFAF8;">
        <h2 style="color: #16A34A; font-size: 24px; margin-bottom: 16px;">🎉 Application Approved</h2>
        <p>Hello <strong>${name}</strong>,</p>
        <p>Great news! Your GemTrace participant application (<strong>${participantCode}</strong>) has been reviewed and <strong>APPROVED</strong> by our compliance team.</p>
        ${comment ? `<div style="background: #F0FDF4; border: 1px solid #BBF7D0; padding: 12px 16px; border-radius: 6px; margin: 16px 0;"><strong>Reviewer Comment:</strong> ${comment}</div>` : ""}
        <p style="margin-top: 24px;">
          <a href="http://localhost:5173/dashboard" style="background: #1A1A1A; color: #FFFFFF; text-decoration: none; padding: 12px 24px; border-radius: 6px; display: inline-block; font-weight: 600;">Go to Dashboard</a>
        </p>
        <hr style="border: none; border-top: 1px solid #E5E5E5; margin: 32px 0 16px 0;" />
        <p style="color: #666666; font-size: 12px;">GemTrace Compliance Team &bull; Digital Blockchain Provenance</p>
      </div>
    `;

    await this.sendMail(to, subject, text, html);
  }

  async sendApplicationMoreInfoEmail(to: string, name: string, comment?: string) {
    const subject = "📋 GemTrace Application Update: Additional Information Required";
    const text = `Hello ${name},\n\n` +
      `Our compliance team reviewed your application and requested additional information.\n\n` +
      (comment ? `Reviewer Request: ${comment}\n\n` : "") +
      `Please log in to your account and update your application details:\n` +
      `http://localhost:5173/application-status\n\n` +
      `Best regards,\n` +
      `The GemTrace Compliance Team`;

    const html = `
      <div style="font-family: Arial, sans-serif; color: #1A1A1A; max-width: 600px; margin: 0 auto; border: 1px solid #E5E5E5; border-radius: 8px; padding: 32px; background: #FAFAF8;">
        <h2 style="color: #D97706; font-size: 24px; margin-bottom: 16px;">📋 Additional Information Required</h2>
        <p>Hello <strong>${name}</strong>,</p>
        <p>Our compliance team reviewed your application and requested additional information before approval.</p>
        ${comment ? `<div style="background: #FFFBEB; border: 1px solid #FDE68A; padding: 12px 16px; border-radius: 6px; margin: 16px 0;"><strong>Reviewer Request:</strong> ${comment}</div>` : ""}
        <p style="margin-top: 24px;">
          <a href="http://localhost:5173/application-status" style="background: #1A1A1A; color: #FFFFFF; text-decoration: none; padding: 12px 24px; border-radius: 6px; display: inline-block; font-weight: 600;">Update Application</a>
        </p>
        <hr style="border: none; border-top: 1px solid #E5E5E5; margin: 32px 0 16px 0;" />
        <p style="color: #666666; font-size: 12px;">GemTrace Compliance Team &bull; Digital Blockchain Provenance</p>
      </div>
    `;

    await this.sendMail(to, subject, text, html);
  }

  async sendApplicationRejectedEmail(to: string, name: string, comment?: string) {
    const subject = "GemTrace Application Update";
    const text = `Hello ${name},\n\n` +
      `We regret to inform you that your GemTrace application has been rejected by our compliance team.\n\n` +
      (comment ? `Feedback: ${comment}\n\n` : "") +
      `If you have questions, please contact support.\n\n` +
      `Best regards,\n` +
      `The GemTrace Compliance Team`;

    const html = `
      <div style="font-family: Arial, sans-serif; color: #1A1A1A; max-width: 600px; margin: 0 auto; border: 1px solid #E5E5E5; border-radius: 8px; padding: 32px; background: #FAFAF8;">
        <h2 style="color: #DC2626; font-size: 24px; margin-bottom: 16px;">Application Rejected</h2>
        <p>Hello <strong>${name}</strong>,</p>
        <p>We regret to inform you that your GemTrace application has been rejected by our compliance team.</p>
        ${comment ? `<div style="background: #FEF2F2; border: 1px solid #FCA5A5; padding: 12px 16px; border-radius: 6px; margin: 16px 0;"><strong>Feedback:</strong> ${comment}</div>` : ""}
        <hr style="border: none; border-top: 1px solid #E5E5E5; margin: 32px 0 16px 0;" />
        <p style="color: #666666; font-size: 12px;">GemTrace Compliance Team &bull; Digital Blockchain Provenance</p>
      </div>
    `;

    await this.sendMail(to, subject, text, html);
  }

  private async sendMail(to: string, subject: string, text: string, html: string) {
    const from = process.env.SMTP_FROM || '"GemTrace Compliance" <noreply@gemtrace.io>';
    console.log(`\n======================================================`);
    console.log(`📧 SENDING APPLICATION STATUS NOTIFICATION TO: ${to}`);
    console.log(`SUBJECT: ${subject}`);
    console.log(`======================================================\n`);

    if (this.transporter) {
      try {
        await this.transporter.sendMail({ from, to, subject, text, html });
        console.log(`✅ Email sent successfully to ${to}`);
      } catch (err) {
        console.error(`❌ Failed to send email via SMTP to ${to}:`, err);
      }
    } else {
      console.log(`ℹ️ [Email Notification Logged] SMTP transporter not active. Message content:\n${text}\n`);
    }
  }
}
