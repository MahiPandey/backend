import XLSX from 'xlsx';
import fs from 'fs';

export const parseExcelFile = (filePath) => {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetNames = workbook.SheetNames;
    
    return {
      sheetNames,
      workbook
    };
  } catch (error) {
    throw new Error(`Error parsing Excel file: ${error.message}`);
  }
};

// export const getSheetData = (filePath, sheetName) => {
//   try {
//     const workbook = XLSX.readFile(filePath);
//     const sheet = workbook.Sheets[sheetName || workbook.SheetNames[0]];
//     const jsonData = XLSX.utils.sheet_to_json(sheet, { defval: '' });
//     return jsonData;
//   } catch (error) {
//     throw new Error(`Error reading sheet data: ${error.message}`);
//   }
// };

export const getSheetData = (filePath, sheetName) => {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheet = workbook.Sheets[sheetName || workbook.SheetNames[0]];

    // UPDATED CODE HERE ↓↓↓
    const jsonData = XLSX.utils.sheet_to_json(sheet, {
      defval: '',
      raw: false,        // Excel formatting applied (percentage stays "25%")
      cellText: true     // Return formatted value instead of raw numbers
    });

    return jsonData;
  } catch (error) {
    throw new Error(`Error reading sheet data: ${error.message}`);
  }
};

export const parseCSVFile = (filePath) => {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(sheet, { defval: '' });
    return {
      sheetNames: [sheetName],
      data: jsonData
    };
  } catch (error) {
    throw new Error(`Error parsing CSV file: ${error.message}`);
  }
};

