const nodemailer = require('nodemailer');
const config = require('../config');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  if (!config.mail.host || !config.mail.user) {
    // No SMTP configured (e.g. local dev without credentials) — log instead of sending.
    transporter = {
      sendMail: async (opts) => {
        console.log('\n[MAIL:DEV] SMTP not configured. Would have sent email:');
        console.log(`  To: ${opts.to}\n  Subject: ${opts.subject}\n  Text: ${opts.text}\n`);
        return { messageId: 'dev-mode-no-smtp' };
      },
    };
    return transporter;
  }

  transporter = nodemailer.createTransport({
    host: config.mail.host,
    port: config.mail.port,
    secure: config.mail.secure,
    auth: {
      user: config.mail.user,
      pass: config.mail.pass,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000,
  });
  return transporter;
}

/**
 * Sends the internal lead-notification email to the AXIS ESTATE team.
 */
async function sendLeadNotification(lead) {
  const t = getTransporter();
  const lines = [
    `New enquiry received via axisestate.in`,
    ``,
    `Name: ${lead.name}`,
    `Company: ${lead.company || '-'}`,
    `Email: ${lead.email}`,
    `Phone: ${lead.phone}`,
    `Property Type: ${lead.propertyType || '-'}`,
    `Budget: ${lead.budget || '-'}`,
    `Preferred Location: ${lead.preferredLocation || '-'}`,
    `Requirement: ${lead.requirement || '-'}`,
    ``,
    `Message:`,
    lead.message || '-',
    ``,
    `Submitted: ${new Date(lead.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`,
  ];

  await t.sendMail({
    from: config.mail.from,
    to: config.mail.to,
    replyTo: lead.email,
    subject: `New Enquiry: ${lead.name} — ${lead.propertyType || 'General'}`,
    text: lines.join('\n'),
  });
}

/**
 * Sends a confirmation email to the person who submitted the enquiry.
 */
async function sendLeadConfirmation(lead) {
  const t = getTransporter();
  await t.sendMail({
    from: config.mail.from,
    to: lead.email,
    subject: 'We received your enquiry — AXIS ESTATE',
    text: `Hi ${lead.name},\n\nThank you for reaching out to AXIS ESTATE. Our commercial real estate advisory team has received your enquiry and will get back to you within 24 business hours.\n\nSummary of your request:\n${lead.requirement || lead.message || '-'}\n\nIf you need immediate assistance, call us or reply to this email.\n\nWarm regards,\nAXIS ESTATE\nShop No. 71, Janipur Colony, Jammu, J&K 180007\neklavya@axisestate.in`,
  });
}

module.exports = { getTransporter, sendLeadNotification, sendLeadConfirmation };
