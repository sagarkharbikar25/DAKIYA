// Email validation, normalization, and typo detection

export interface EmailValidationResult {
  validity: 'valid' | 'invalid' | 'suspect';
  reason?: string;
  suggestion?: string;
}

const COMMON_DOMAIN_TYPOS: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'hotmial.com': 'hotmail.com',
  'outlok.com': 'outlook.com',
};

// Standard RFC 5322 compatible lightweight regex
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export function normalizeEmail(email: string | null | undefined): string {
  if (!email) return '';
  return email.trim().toLowerCase();
}

export function validateEmail(rawEmail: string | null | undefined): EmailValidationResult {
  if (!rawEmail) {
    return { validity: 'invalid', reason: 'Email is empty' };
  }

  const trimmed = rawEmail.trim();

  // Check for multiple emails in one cell (separated by comma, semicolon, or space)
  if (/[,;]/.test(trimmed) || (trimmed.includes(' ') && trimmed.includes('@'))) {
    return {
      validity: 'suspect',
      reason: 'Multiple emails or spaces detected in cell. Please separate them.',
    };
  }

  const normalized = normalizeEmail(trimmed);

  if (!EMAIL_REGEX.test(normalized)) {
    return { validity: 'invalid', reason: 'Invalid email format' };
  }

  const parts = normalized.split('@');
  if (parts.length !== 2) {
    return { validity: 'invalid', reason: 'Invalid email structure' };
  }

  const domain = parts[1];

  // Check typo domain
  if (COMMON_DOMAIN_TYPOS[domain]) {
    const suggestedDomain = COMMON_DOMAIN_TYPOS[domain];
    return {
      validity: 'suspect',
      reason: `Possible typo in domain (${domain})`,
      suggestion: `${parts[0]}@${suggestedDomain}`,
    };
  }

  // Check if TLD is .con
  if (domain.endsWith('.con')) {
    return {
      validity: 'suspect',
      reason: 'Domain ends with .con instead of .com',
      suggestion: `${parts[0]}@${domain.replace(/\.con$/, '.com')}`,
    };
  }

  return { validity: 'valid' };
}

