import { diffLines, Change } from 'diff';

export interface DiffLine {
  type: 'added' | 'removed' | 'unchanged';
  content: string;
  oldLineNum?: number;
  newLineNum?: number;
}

export function computeDiff(oldText: string, newText: string): DiffLine[] {
  const changes: Change[] = diffLines(oldText, newText);
  const result: DiffLine[] = [];
  let oldLine = 1;
  let newLine = 1;

  for (const change of changes) {
    const lines = change.value.split('\n');
    // Remove trailing empty string from split
    if (lines[lines.length - 1] === '') lines.pop();

    for (const line of lines) {
      if (change.added) {
        result.push({ type: 'added', content: line, newLineNum: newLine++ });
      } else if (change.removed) {
        result.push({ type: 'removed', content: line, oldLineNum: oldLine++ });
      } else {
        result.push({
          type: 'unchanged',
          content: line,
          oldLineNum: oldLine++,
          newLineNum: newLine++,
        });
      }
    }
  }

  return result;
}
