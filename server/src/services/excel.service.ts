import ExcelJS from 'exceljs';
import Papa from 'papaparse';
import fs from 'fs';
import path from 'path';
import { validateEmail, normalizeEmail } from './validate-email';
import { extractTextFromFile, extractContactsFromText } from './converter.service';

export interface CleanedContact {
  rowNo: number;
  name: string;
  sortName: string;
  firstName: string;
  email: string;
  emailNorm: string;
  validity: 'valid' | 'invalid' | 'suspect';
  validityReason?: string;
  data: Record<string, string>;
}

export interface ParseResult {
  columns: string[];
  columnMap: {
    email: string;
    name: string;
    company?: string;
    role?: string;
  };
  totalRows: number;
  validRows: number;
  duplicateRows: number;
  invalidRows: number;
  suspectRows: number;
  contacts: CleanedContact[];
}

export function toTitleCase(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function extractFirstName(fullName: string): string {
  if (!fullName) return '';
  const firstWord = fullName.trim().split(/\s+/)[0];
  return toTitleCase(firstWord);
}

export function sanitizeKey(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export async function parseFile(filePath: string, originalName: string): Promise<ParseResult> {
  const ext = path.extname(originalName).toLowerCase();
  let rawRows: Record<string, any>[] = [];
  let headers: string[] = [];

  if (ext === '.docx' || ext === '.pdf' || ext === '.txt') {
    const rawText = await extractTextFromFile(filePath, originalName);
    const extracted = extractContactsFromText(rawText);
    headers = ['name', 'email', 'company', 'role'];
    rawRows = extracted.contacts.map((c) => ({
      name: c.name,
      email: c.email,
      company: c.company,
      role: c.role,
    }));
  } else if (ext === '.csv') {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const parsed = Papa.parse<Record<string, any>>(fileContent, {
      header: true,
      skipEmptyLines: 'greedy',
    });
    headers = parsed.meta.fields || [];
    rawRows = parsed.data;
  } else {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    const worksheet = workbook.worksheets[0];
    if (!worksheet) {
      throw new Error('Workbook contains no sheets');
    }

    const headerRow = worksheet.getRow(1);
    headerRow.eachCell((cell, colNumber) => {
      headers[colNumber - 1] = String(cell.value || '').trim();
    });

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; // skip header
      const rowData: Record<string, any> = {};
      let hasData = false;
      headers.forEach((header, idx) => {
        const val = row.getCell(idx + 1).value;
        const stringVal = val === null || val === undefined ? '' : String(val).trim();
        if (stringVal) hasData = true;
        rowData[header] = stringVal;
      });
      if (hasData) {
        rawRows.push(rowData);
      }
    });
  }

  if (headers.length === 0) {
    throw new Error('No headers found in the first row');
  }

  // Auto-detect columns
  let emailCol = headers.find((h) => /email|mail/i.test(h)) || '';
  let nameCol = headers.find((h) => /^name$|full.*name|candidate|recruiter/i.test(h)) || '';
  const companyCol = headers.find((h) => /company|org|firm|employer/i.test(h));
  const roleCol = headers.find((h) => /role|position|designation|title|job/i.test(h));

  // Fallback email detection: check first 5 rows for email-like cell
  if (!emailCol && rawRows.length > 0) {
    for (const h of headers) {
      const matchCount = rawRows.slice(0, 5).filter((r) => /@/.test(String(r[h] || ''))).length;
      if (matchCount >= 2) {
        emailCol = h;
        break;
      }
    }
  }

  // Fallback name detection: column with 'name' anywhere
  if (!nameCol) {
    nameCol = headers.find((h) => /name/i.test(h)) || headers[0];
  }

  const seenEmails = new Set<string>();
  const contacts: CleanedContact[] = [];

  let duplicateCount = 0;
  let invalidCount = 0;
  let suspectCount = 0;
  let validCount = 0;

  rawRows.forEach((row, index) => {
    const rawName = String(row[nameCol] || '').trim();
    const rawEmail = String(row[emailCol] || '').trim();
    const emailNorm = normalizeEmail(rawEmail);
    const firstName = extractFirstName(rawName);

    // Normalize all data keys
    const rowData: Record<string, string> = {
      name: rawName,
      first_name: firstName,
      email: emailNorm,
    };

    if (companyCol && row[companyCol]) {
      rowData.company = String(row[companyCol]).trim();
    }
    if (roleCol && row[roleCol]) {
      rowData.role = String(row[roleCol]).trim();
    }

    headers.forEach((h) => {
      const safeKey = sanitizeKey(h);
      if (!rowData[safeKey]) {
        rowData[safeKey] = String(row[h] || '').trim();
      }
    });

    const validation = validateEmail(rawEmail);
    let validity = validation.validity;
    let validityReason = validation.reason;

    if (validity === 'valid') {
      if (seenEmails.has(emailNorm)) {
        validity = 'invalid';
        validityReason = 'Duplicate email in file';
        duplicateCount++;
      } else {
        seenEmails.add(emailNorm);
        validCount++;
      }
    } else if (validity === 'suspect') {
      suspectCount++;
      if (emailNorm) seenEmails.add(emailNorm);
    } else {
      invalidCount++;
    }

    contacts.push({
      rowNo: index + 2, // Excel 1-based, skipping header
      name: rawName,
      sortName: rawName.toLowerCase(),
      firstName,
      email: rawEmail,
      emailNorm,
      validity,
      validityReason,
      data: rowData,
    });
  });

  // Sort A–Z by name (case-insensitive). Rows with no name go to the end.
  contacts.sort((a, b) => {
    if (!a.sortName && !b.sortName) return 0;
    if (!a.sortName) return 1;
    if (!b.sortName) return -1;
    return a.sortName.localeCompare(b.sortName);
  });

  return {
    columns: headers,
    columnMap: {
      email: emailCol,
      name: nameCol,
      ...(companyCol ? { company: companyCol } : {}),
      ...(roleCol ? { role: roleCol } : {}),
    },
    totalRows: contacts.length,
    validRows: validCount,
    duplicateRows: duplicateCount,
    invalidRows: invalidCount,
    suspectRows: suspectCount,
    contacts,
  };
}

