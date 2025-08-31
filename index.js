const fs = require("fs");
const csv = require("csv-parser");
const path = require("path");
const sendGmail = require("./sendEmail");
const generateAIText = require("./aiData");

// CONFIG
const CSV_FILE = "hrEmails.csv";
const PROGRESS_FILE = "progress.json";

// Read progress or start from 0
function getLastIndex() {
  if (fs.existsSync(PROGRESS_FILE)) {
    const data = JSON.parse(fs.readFileSync(PROGRESS_FILE, "utf8"));
    return data.lastIndex || 0;
  }
  return 0;
}

function saveLastIndex(index) {
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify({ lastIndex: index }, null, 2));
}

// Load CSV into memory
function loadCsvData() {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(CSV_FILE)
      .pipe(csv())
      .on("data", (data) => results.push(data))
      .on("end", () => resolve(results))
      .on("error", reject);
  });
}

// Generate random delay between 50–70 mins (ms)
function randomHourlyDelay() {
  const min = 10 * 60 * 1000; // 50 minutes
  const max = 12 * 60 * 1000; // 70 minutes
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Recursive loop for sending emails continuously
async function sendEmailsContinuously() {
  const data = await loadCsvData();
  let lastIndex = getLastIndex();

  if (lastIndex >= data.length) {
    console.log("No more emails to send. Done!");
    return;
  }

  const row = data[lastIndex];
  console.log(`Preparing email for: ${row.Email}`);

  // const achievementPrompt = `consider you are writing an email to '${row.Company}' and you want to add something in place of [specificAchievementOfCompany]. what would you add...`;
  // const missionPrompt = `consider you are a fullstack developer writing to ${row.Company} what would you add in place of [missionAspect]...`;
  // const newsPrompt = `consider you are a fullstack developer writing to '${row.Company}', what recent company news would draw your attention...`;

  // const [achievement, mission, news] = await Promise.all([
  //   generateAIText(achievementPrompt),
  //   generateAIText(missionPrompt),
  //   generateAIText(newsPrompt)
  // ]);

  const achievementPrompt = `consider you are writing an email to '${row.Company}' and you want to add something in place of [specificAchievementOfCompany]. what would you add, give me only what you would add there without rest of the email, keep it contextual, Hi [hrName],



I hope you're doing well. I've been following [companyName] and am genuinely impressed by [specificAchievementOfCompany].



As someone with experience in [yourExpertise], I'm drawn to how you're [missionAspect]. Your recent [recentCompanyNews] particularly caught my attention.



I'd love to explore if there might be ways for someone with my background in [keySkills] to contribute to [companyName]'s journey. I'm not reaching out about a specific role, but rather to connect and see if my experience could be of value as you continue scaling.



Would you be open to a brief 15-minute conversation? I'm happy to share more about my background and learn about your current priorities.



Best regards,`;
      const missionPrompt = `considetr you are a fullstack developer writing to ${row.Company} what would you add in place of [missionAspect] of this email, give me only what you would add there without rest of the email, keep it contextual, Hi [hrName],



I hope you're doing well. I've been following [companyName] and am genuinely impressed by [specificAchievementOfCompany].



As someone with experience in [yourExpertise], I'm drawn to how you're [missionAspect]. Your recent [recentCompanyNews] particularly caught my attention.



I'd love to explore if there might be ways for someone with my background in [keySkills] to contribute to [companyName]'s journey. I'm not reaching out about a specific role, but rather to connect and see if my experience could be of value as you continue scaling.



Would you be open to a brief 15-minute conversation? I'm happy to share more about my background and learn about your current priorities.



Best regards,`;
      const newsPrompt = `consider you are a fullstack developer writing to '${row.company}' and you want to fill the space of [recentCompanyNews] in the following email, what recent company news would draw your attention to this company, give me only what you would add there without rest of the email, keep it contextual Hi [hrName],



I hope you're doing well. I've been following [companyName] and am genuinely impressed by [specificAchievementOfCompany].



As someone with experience in [yourExpertise], I'm drawn to how you're [missionAspect]. Your recent [recentCompanyNews] particularly caught my attention.



I'd love to explore if there might be ways for someone with my background in [keySkills] to contribute to [companyName]'s journey. I'm not reaching out about a specific role, but rather to connect and see if my experience could be of value as you continue scaling.



Would you be open to a brief 15-minute conversation? I'm happy to share more about my background and learn about your current priorities.



Best regards.`;
      const [achievement, mission, news] = await Promise.all([
            generateAIText(achievementPrompt),
            generateAIText(missionPrompt),
            generateAIText(newsPrompt)
        ]);

  const emailData = {
    recipientEmail: row.Email,
    companyName: row.Company,
    hrName: row.Name,
    specificAchievementOfCompany: achievement || `your company's recent progress`,
    yourExpertise: "full-stack development",
    missionAspect: mission || `your company's forward-thinking mission`,
    recentCompanyNews: news || `your company's latest developments`,
    keySkills: "React, Node.js and Rust",
    yourName: "Jatin Shimpi",
    yourPhoneNumber: "+91 9764308327",
    yourLinkedInProfile: "linkedin.com/in/jatin-shimpi-41ba7b2aa/"
  };

  // Send the email
  console.log(`Sending email to: ${row.Email}`);
  sendGmail(emailData);

  // Save progress
  saveLastIndex(lastIndex + 1);

  // Schedule the next email after random delay
  const delay = randomHourlyDelay();
  console.log(`Next email will be sent in ${(delay / 60000).toFixed(1)} minutes...`);

  setTimeout(sendEmailsContinuously, delay);
}

// Start continuous sending
sendEmailsContinuously().catch(console.error);
