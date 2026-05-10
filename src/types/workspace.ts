export interface FileTreeNode {
  name: string;
  path: string;
  isDir: boolean;
  size: number;
  children?: FileTreeNode[];
  expanded?: boolean;
}

export interface WorkspaceInfo {
  name: string;
  path: string;
  gitBranch?: string;
  hasClaudeMd: boolean;
}

export interface FileEntry {
  name: string;
  path: string;
  is_dir: boolean;
  size: number;
}

export interface SearchResult {
  path: string;
  name: string;
  line_number: number;
  line_text: string;
}
