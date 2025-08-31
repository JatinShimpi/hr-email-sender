// converter.js (Final, More Flexible Version)

const mammoth = require("mammoth");
const fs = require("fs");

const inputFile = "CompanyWise HR contact (1).docx";
const outputFile = "hrEmails.csv";

/**
 * A helper function to format a string for a CSV cell.
 * @param {string} text - The text for the CSV cell.
 * @returns {string} - The formatted CSV cell text.
 */
function formatCsvCell(text = '') {
  const cell = text.trim();
  if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
    return `"${cell.replace(/"/g, '""')}"`;
  }
  return cell;
}

/**
 * Parses the raw text by finding the SNo as an "anchor" for each record.
 * @param {string} text - The raw text from the document.
 * @returns {string} - A string formatted as a CSV file.
 */
function parseTextToCsv(text) {
  const csvHeader = "SNo,Name,Email,Title,Company\n";
  const records = [];

  const lines = text.split('\n').filter(line => line.trim() !== '');

  for (let i = 0; i < lines.length; i++) {
    const currentLine = lines[i].trim();

    // --- THIS IS THE FIX ---
    // The previous regex /^\d+$/ was too strict.
    // This new regex /^\d+/ checks if the line simply STARTS with a number,
    // which is more robust against hidden characters or punctuation.
    if (/^\d+/.test(currentLine)) {
      
      if (lines[i+4]) {
        const sno = lines[i];
        const name = lines[i+1];
        const email = lines[i+2];
        const title = lines[i+3];
        const company = lines[i+4];

        records.push([
          formatCsvCell(sno),
          formatCsvCell(name),
          formatCsvCell(email),
          formatCsvCell(title),
          formatCsvCell(company)
        ].join(','));
        
        i += 4;
      }
    }
  }

  // If no records were found, return an empty string to avoid an empty file with only a header.
  if (records.length === 0) {
    console.warn("⚠️ Warning: No records were parsed. The output file will be empty. Check the .docx file's text structure.");
    return ""; // Return empty string
  }

  return csvHeader + records.join('\n');
}

// Main function to run the conversion
async function convertDocxToCsv() {
  console.log(`Reading from ${inputFile}...`);
  try {
    const result = await mammoth.extractRawText({ path: inputFile });
    const text = result.value;

    console.log("Parsing text with flexible logic...");
    const csvData = parseTextToCsv(text);

    // Only write the file if data was actually parsed
    if (csvData) {
      fs.writeFileSync(outputFile, csvData);
      console.log(`✅ Success! Data has been written to ${outputFile}`);
    } else {
      // If csvData is empty, we create an empty file to signify no data was found.
      fs.writeFileSync(outputFile, ''); 
      console.log("Finished process. No data was written as none was found.");
    }

  } catch (error) {
    console.error("An error occurred during conversion:", error);
  }
}

// Run the main function
convertDocxToCsv();