export interface CommitTemplate {
  id: string;
  name: string;
  format: string;
}

export const COMMIT_TEMPLATES: CommitTemplate[] = [
  {
    id: 'conventional',
    name: 'Conventional',
    format: 'type(scope): description — e.g. feat(auth): add login page. Types: feat, fix, docs, style, refactor, perf, test, chore, ci, build',
  },
  {
    id: 'simple',
    name: 'Simple',
    format: 'A single concise sentence describing the change',
  },
  {
    id: 'detailed',
    name: 'Detailed',
    format: 'type: description\n\nDetailed body explaining what and why\n\nBREAKING CHANGE: (if applicable)',
  },
  {
    id: 'gitmoji',
    name: 'Gitmoji',
    format: 'emoji description — e.g. :sparkles: add new feature, :bug: fix crash on login. Use standard gitmoji codes',
  },
];

export function getCommitPrompt(diff: string, template: CommitTemplate): string {
  return `Generate a git commit message for the following staged changes.

Format: ${template.format}

Rules:
- Output ONLY the commit message, nothing else
- Keep the first line under 72 characters
- Use imperative mood ("add" not "added", "fix" not "fixed")
- Do NOT wrap in quotes, backticks, or markdown fences
- Do NOT add any explanation or prefix like "Commit message:"

Staged diff:
${diff}`;
}

export function cleanCommitMessage(raw: string): string {
  let msg = raw.trim();
  // Strip markdown code fences
  if (msg.startsWith('```') && msg.endsWith('```')) {
    msg = msg.slice(3, -3).trim();
    // Remove language tag if present
    const firstNewline = msg.indexOf('\n');
    if (firstNewline > 0 && !msg.substring(0, firstNewline).includes(' ')) {
      msg = msg.substring(firstNewline + 1).trim();
    }
  }
  // Strip wrapping quotes
  if ((msg.startsWith('"') && msg.endsWith('"')) || (msg.startsWith("'") && msg.endsWith("'"))) {
    msg = msg.slice(1, -1).trim();
  }
  return msg;
}

const STORAGE_KEY = 'claude-commit-template';

export function loadSelectedTemplate(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) || 'conventional';
  } catch {
    return 'conventional';
  }
}

export function saveSelectedTemplate(id: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // ignore
  }
}
