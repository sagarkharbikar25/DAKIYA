// Template and subject rendering engine with fallback support and missing variable detection

export interface RenderResult {
  renderedText: string;
  renderedHtml: string;
  missingVariables: string[];
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function autoLink(text: string): string {
  const urlRegex = /(https?:\/\/[^\s<]+)/g;
  return text.replace(urlRegex, (url) => `<a href="${url}" target="_blank" rel="noopener noreferrer" style="color: #FFBF0B; text-decoration: underline;">${url}</a>`);
}

/**
 * Parses and replaces variables like {{first_name}} or {{company|your company}}
 */
export function renderTemplate(
  template: string,
  variables: Record<string, string | undefined>
): RenderResult {
  const missingVariables: string[] = [];

  // Match {{var_name}} or {{var_name|fallback}}
  const renderedText = template.replace(/\{\{\s*([a-zA-Z0-9_-]+)(?:\s*\|\s*([^}]+))?\s*\}\}/g, (_match, varName, fallback) => {
    const key = varName.trim().toLowerCase();
    const val = variables[key];

    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return String(val).trim();
    }

    if (fallback !== undefined && fallback !== null) {
      return fallback.trim();
    }

    // No value and no fallback -> missing variable error
    missingVariables.push(key);
    return `{{${varName}}}`;
  });

  // Convert plain text to email-safe HTML (preserving line breaks and auto-linking URLs)
  const escaped = escapeHtml(renderedText);
  const withLinks = autoLink(escaped);
  const renderedHtml = withLinks
    .split(/\r?\n\r?\n/)
    .map((paragraph) => `<p style="margin: 0 0 16px 0; line-height: 1.6;">${paragraph.replace(/\r?\n/g, '<br/>')}</p>`)
    .join('');

  return {
    renderedText,
    renderedHtml,
    missingVariables: Array.from(new Set(missingVariables)),
  };
}

