import { useEditorStore } from '@/stores/editorStore';

export function EditorTabs() {
  const { tabs, activeTabPath, setActiveTab, closeTab } = useEditorStore();

  if (tabs.length === 0) return null;

  return (
    <div className="editor-tabs">
      {tabs.map((tab) => (
        <div
          key={tab.path}
          className={`editor-tab ${tab.path === activeTabPath ? 'active' : ''}`}
          onClick={() => setActiveTab(tab.path)}
        >
          <span className="tab-icon">{getFileIcon(tab.name)}</span>
          <span>{tab.name}</span>
          {tab.dirty && <span className="dirty-dot" />}
          <span
            className="close-btn"
            onClick={(e) => {
              e.stopPropagation();
              closeTab(tab.path);
            }}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </span>
        </div>
      ))}
    </div>
  );
}

function getFileIcon(filename: string): React.ReactNode {
  const ext = filename.split('.').pop()?.toLowerCase() || '';

  const iconColors: Record<string, string> = {
    ts: '#3178c6',
    tsx: '#3178c6',
    js: '#f7df1e',
    jsx: '#f7df1e',
    py: '#3776ab',
    rs: '#ff4f00',
    go: '#00add8',
    html: '#e34c26',
    css: '#264de4',
    json: '#fbbf24',
    md: '#888888',
  };

  const color = iconColors[ext] || '#888888';

  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
      <polyline points="13 2 13 9 20 9" />
    </svg>
  );
}
