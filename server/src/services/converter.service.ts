import fs from 'fs';
import path from 'path';
import ExcelJS from 'exceljs';
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

export interface ExtractedContact {
  id: string;
  name: string;
  email: string;
  company: string;
  role: string;
}

const GENERIC_DOMAINS = new Set([
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com',
  'protonmail.com', 'mail.com', 'zoho.com', 'aol.com', 'live.com'
]);

const IGNORED_PREFIXES = [
  'noreply', 'no-reply', 'donotreply', 'do-not-reply', 'mailer-daemon', 'privacy',
  'support', 'info', 'contact', 'admin', 'billing', 'notifications'
];

export async function extractTextFromFile(filePath: string, originalName: string): Promise<string> {
  const ext = path.extname(originalName).toLowerCase();
  
  if (ext === '.pdf') {
    const dataBuffer = fs.readFileSync(filePath);
    const parsed = await pdfParse(dataBuffer);
    return parsed.text || '';
  }

  if (ext === '.docx') {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value || '';
  }

  // Fallback for .txt, .csv, and other text-based files
  return fs.readFileSync(filePath, 'utf-8');
}

export function extractContactsFromText(rawText: string): { contacts: ExtractedContact[]; totalEmailsFound: number; duplicatesRemoved: number } {
  // Regex to catch all valid email formats
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const lines = rawText.split(/\r?\n/);
  
  const seenEmails = new Set<string>();
  const contacts: ExtractedContact[] = [];
  let totalEmailsFound = 0;

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    const matchedEmails = trimmedLine.match(emailRegex);
    if (!matchedEmails) continue;

    for (const email of matchedEmails) {
      totalEmailsFound++;
      const lowerEmail = email.toLowerCase();

      // Skip common bot / system emails
      const prefix = lowerEmail.split('@')[0];
      if (IGNORED_PREFIXES.some(p => prefix === p || prefix.startsWith(p + '+'))) {
        continue;
      }

      // Deduplicate
      if (seenEmails.has(lowerEmail)) {
        continue;
      }
      seenEmails.add(lowerEmail);

      // Infer Name from surrounding text on the same line, or fall back to email username
      let inferredName = '';
      const emailIndex = trimmedLine.indexOf(email);
      const beforeEmail = trimmedLine.substring(0, emailIndex).trim();

      // Clean up common delimiters & leading numbering (e.g. "1.", "2)", "[3]")
      const cleanBefore = beforeEmail
        .replace(/^\s*\d+[\.\)\-\]]\s*/, '') // strip leading list numbering
        .replace(/[,|:;\t<>\-\[\]\(\)]+/g, ' ')
        .trim();

      // Separate common title/role tokens from name
      const tokens = cleanBefore.split(/\s+/).filter(w => w.length > 1 && !w.includes('@'));
      const nameWords: string[] = [];
      let detectedRole = '';

      for (const token of tokens) {
        const lower = token.toLowerCase();
        if (['hr', 'recruiter', 'manager', 'lead', 'director', 'talent', 'engineer', 'developer', 'dean', 'head'].includes(lower)) {
          if (!detectedRole) detectedRole = token.toUpperCase();
        } else {
          nameWords.push(token);
        }
      }

      if (nameWords.length >= 1 && nameWords.length <= 4) {
        inferredName = nameWords.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
      } else {
        // Fallback: parse name from email prefix e.g. "sagar.kharbikar" -> "Sagar Kharbikar"
        inferredName = prefix
          .replace(/[0-9]+/g, '')
          .split(/[._-]+/)
          .filter(Boolean)
          .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(' ') || 'Recipient';
      }

      // Infer Company from email domain or nearby line tokens
      const domain = lowerEmail.split('@')[1];
      let inferredCompany = '';
      if (!GENERIC_DOMAINS.has(domain)) {
        // e.g. "google.co.in" or "microsoft.com" -> "Google" or "Microsoft"
        const parts = domain.split('.');
        const primary = parts.length > 2 && (parts[1] === 'co' || parts[1] === 'com' || parts[1] === 'ac')
          ? parts[0]
          : parts[0];
        inferredCompany = primary.charAt(0).toUpperCase() + primary.slice(1);
      }

      // Infer Role if keywords found in line
      let inferredRole = '';
      const lowerLine = trimmedLine.toLowerCase();
      if (lowerLine.includes('hr') || lowerLine.includes('recruiter') || lowerLine.includes('talent')) {
        inferredRole = 'HR / Recruiter';
      } else if (lowerLine.includes('engineer') || lowerLine.includes('developer')) {
        inferredRole = 'Software Engineer';
      } else if (lowerLine.includes('founder') || lowerLine.includes('ceo') || lowerLine.includes('cto')) {
        inferredRole = 'Founder / Exec';
      }

      contacts.push({
        id: `c_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        name: inferredName,
        email: lowerEmail,
        company: inferredCompany,
        role: inferredRole,
      });
    }
  }

  const duplicatesRemoved = totalEmailsFound - contacts.length;
  return { contacts, totalEmailsFound, duplicatesRemoved };
}

export async function createExcelBuffer(contacts: ExtractedContact[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Contacts');

  worksheet.columns = [
    { header: 'Name', key: 'name', width: 25 },
    { header: 'Email', key: 'email', width: 35 },
    { header: 'Company', key: 'company', width: 25 },
    { header: 'Role', key: 'role', width: 25 },
  ];

  // Header styling (warm postal gold tone)
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FF292411' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFFFBF0B' },
  };

  contacts.forEach(c => {
    worksheet.addRow({
      name: c.name,
      email: c.email,
      company: c.company,
      role: c.role,
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
