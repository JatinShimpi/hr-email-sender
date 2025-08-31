// Import necessary packages
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

// Initialize the Google Generative AI client with your API key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function generateAIText(prompt) {
  try {
    // For text-only input, use the gemini-pro model
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Generate content from the prompt
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    return text;
  } catch (error) {
    console.error("ERROR: ", error);
    return '';
  }
}

module.exports = generateAIText 


// // Example usage with a specific achievement for SourceFuse Technologies
// (async () => {
//   // A notable achievement for SourceFuse is becoming an AWS Premier Tier Services Partner.
//   const prompt = `"I hope you're doing well. I've been following SourceFuse Technologies and am genuinely impressed by your achievement of becoming an AWS Premier Tier Services Partner."`;

//   console.log("Sending prompt to Gemini...");
//   const text = await generateAIText(prompt);
//   console.log("--- Gemini's Response ---");
//   console.log(text);
// })();