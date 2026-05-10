export interface EditorTab {
  path: string;
  name: string;
  content: string;
  language: string;
  dirty: boolean;
}

export interface EditorState {
  tabs: EditorTab[];
  activeTabPath: string | null;
}
