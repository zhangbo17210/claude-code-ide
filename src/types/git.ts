export interface GitFileStatus {
  path: string;
  status: string; // M, A, D, ??, R, etc.
  staged: boolean;
}

export interface GitCommit {
  hash: string;
  author: string;
  date: string;
  message: string;
}

export interface GitBranch {
  name: string;
  is_current: boolean;
  is_remote: boolean;
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'M':
      return 'var(--accent-yellow)';
    case 'A':
      return 'var(--accent-green)';
    case 'D':
      return 'var(--accent-red)';
    case '??':
      return 'var(--text-muted)';
    case 'R':
      return 'var(--accent-blue)';
    default:
      return 'var(--text-secondary)';
  }
}

export function getStatusLabel(status: string): string {
  switch (status) {
    case 'M':
      return 'Modified';
    case 'A':
      return 'Added';
    case 'D':
      return 'Deleted';
    case '??':
      return 'Untracked';
    case 'R':
      return 'Renamed';
    default:
      return status;
  }
}
