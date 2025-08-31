const nodemailer = require('nodemailer');
// Load environment variables from .env file
require('dotenv').config();

async function sendGmail({
  recipientEmail,
  companyName,
  hrName,
  specificAchievementOfCompany,
  yourExpertise,
  missionAspect,
  recentCompanyNews,
  keySkills,
  yourName,
  yourPhoneNumber,
  yourLinkedInProfile}) {
  // 1. Create a transporter for Gmail
  // We use the 'gmail' service which has the correct host and port settings built-in.
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER, // Your email from .env file
      pass: process.env.GMAIL_PASS, // Your App Password from .env file
    },
  });

  const firstName = hrName.split(" ")[0];
  
  // 2. Define the email options
  const mailOptions = {
  from: `"Jatin Shimpi" <${process.env.GMAIL_USER}>`, // Sender address
  to: recipientEmail, // Recipient's email address
  subject: `Exploring opportunities at ${companyName}`,
  html: `
    <p>Hi ${firstName},</p>
    <p>I hope you're doing well. I've been following ${companyName} and am genuinely impressed by ${specificAchievementOfCompany}.</p>
    <p>As someone with experience in ${yourExpertise}, I'm drawn to how you're ${missionAspect}. Your recent ${recentCompanyNews} particularly caught my attention.</p>
    <p>&nbsp;I'd love to explore if there might be ways for someone with my background in ${keySkills} to contribute to ${companyName}'s journey. I'm not reaching out about a specific role, but rather to connect and see if my experience could be of value as you continue scaling.</p>
    <p>Would you be open to a brief 15-minute conversation? I'm happy to share more about my background and learn about your current priorities.</p>
    <p>Best regards,</p>
    <p>${yourName}<br>
    ${yourPhoneNumber}<br>
    ${yourLinkedInProfile}</p>
  `,
};

  // 3. Send the email
  try {
    console.log("Attempting to send email via Gmail...");
    await transporter.sendMail(mailOptions);
    console.log("✅ Email sent successfully!");
  } catch (error) {
    console.error("Error sending email:", error);
  }
}

module.exports = sendGmail;