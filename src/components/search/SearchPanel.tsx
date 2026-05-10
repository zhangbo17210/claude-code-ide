import { useState, useRef, useCallback, useEffect } from 'react';
import { useWorkspaceStore } from '@/stores/workspaceStore';
import { useEditorStore, detectLanguage } from '@/stores/editorStore';
import { searchFiles, searchContent, readFile } from '@/lib/fs-client';
import { FileEntry, SearchResult } from '@/types/workspace';

type SearchMode = 'files' | 'content';

export function SearchPanel() {
  const workspace = useWorkspaceStore((s) => s.workspace);
  const openFile = useEditorStore((s) => s.openFile);

  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<SearchMode>('files');
  const [fileResults, setFileResults] = useState<FileEntry[]>([]);
  const [contentResults, setContentResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const doSearch = useCallback(
    async (q: string, m: SearchMode) => {
      if (!workspace || !q.trim()) {
        setFileResults([]);
        setContentResults([]);
        setHasSearched(false);
        return;
      }

      setSearching(true);
      setHasSearched(true);

      try {
        if (m === 'files') {
          const results = await searchFiles(workspace.path, q.trim());
          setFileResults(results);
          setContentResults([]);
        } else {
          const results = await searchContent(workspace.path, q.trim());
          setContentResults(results);
          setFileResults([]);
        }
      } catch (err) {
        console.error('Search failed:', err);
      } finally {
        setSearching(false);
      }
    },
    [workspace]
  );

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(value, mode), 300);
  };

  const handleModeChange = (newMode: SearchMode) => {
    setMode(newMode);
    if (query.trim()) {
      doSearch(query, newMode);
    }
  };

  // Cleanup debounce
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleOpenFile = async (path: string, name: string) => {
    try {
      const content = await readFile(path);
      const language = detectLanguage(name);
      openFile(path, name, content, language);
    } catch (err) {
      console.error('Failed to open file:', err);
    }
  };

  const highlightMatch = (text: string, q: string) => {
    if (!q.trim()) return text;
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <span style={{ color: 'var(--accent-yellow)', fontWeight: 600 }}>
          {text.slice(idx, idx + q.length)}
        </span>
        {text.slice(idx + q.length)}
      </>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div
        style={{
          padding: '8px 12px',
          borderBottom: '1px solid var(--border-primary)',
        }}
      >
        <span
          style={{
            fontSize: '11px',
            fontWeight: 600,
            textTransform: 'uppercase',
            color: 'var(--text-secondary)',
            letterSpacing: '0.5px',
          }}
        >
          Search
        </span>
      </div>

      {/* Search input */}
      <div style={{ padding: '8px 10px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'var(--bg-primary)',
            border: '1px solid var(--border-secondary)',
            borderRadius: '6px',
            padding: '0 8px',
            transition: 'border-color var(--transition-fast)',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = 'var(--accent-primary)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-secondary)';
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--text-muted)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ flexShrink: 0 }}
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder={mode === 'files' ? 'Search files...' : 'Search content...'}
            style={{
              flex: 1,
              padding: '6px 6px',
              fontSize: '12px',
              backgroundColor: 'transparent',
              color: 'var(--text-primary)',
              border: 'none',
              outline: 'none',
              fontFamily: 'var(--font-ui)',
            }}
          />
          {query && (
            <button
              onClick={() => {
                setQuery('');
                setFileResults([]);
                setContentResults([]);
                setHasSearched(false);
              }}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-muted)',
                padding: '2px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>

        {/* Mode toggle */}
        <div
          style={{
            display: 'flex',
            gap: '2px',
            marginTop: '6px',
            backgroundColor: 'var(--bg-primary)',
            borderRadius: '4px',
            padding: '2px',
          }}
        >
          <button
            onClick={() => handleModeChange('files')}
            style={{
              flex: 1,
              padding: '4px 0',
              fontSize: '11px',
              backgroundColor: mode === 'files' ? 'var(--bg-active)' : 'transparent',
              color: mode === 'files' ? 'var(--text-primary)' : 'var(--text-muted)',
              border: 'none',
              borderRadius: '3px',
              cursor: 'pointer',
              fontFamily: 'var(--font-ui)',
              transition: 'all var(--transition-fast)',
            }}
          >
            File Names
          </button>
          <button
            onClick={() => handleModeChange('content')}
            style={{
              flex: 1,
              padding: '4px 0',
              fontSize: '11px',
              backgroundColor: mode === 'content' ? 'var(--bg-active)' : 'transparent',
              color: mode === 'content' ? 'var(--text-primary)' : 'var(--text-muted)',
              border: 'none',
              borderRadius: '3px',
              cursor: 'pointer',
              fontFamily: 'var(--font-ui)',
              transition: 'all var(--transition-fast)',
            }}
          >
            Content
          </button>
        </div>
      </div>

      {/* Results */}
      <div style={{ flex: 1, overflow: 'auto', paddingBottom: '8px' }}>
        {searching && (
          <div
            style={{
              padding: '12px',
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: '11px',
            }}
          >
            Searching...
          </div>
        )}

        {!searching && hasSearched && fileResults.length === 0 && contentResults.length === 0 && (
          <div
            style={{
              padding: '12px',
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: '11px',
            }}
          >
            No results found
          </div>
        )}

        {!searching && !hasSearched && (
          <div
            style={{
              padding: '16px 12px',
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: '11px',
            }}
          >
            Search across your workspace
          </div>
        )}

        {/* File name results */}
        {fileResults.map((file) => (
          <div
            key={file.path}
            onClick={() => handleOpenFile(file.path, file.name)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              cursor: 'pointer',
              transition: 'background-color var(--transition-fast)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={file.is_dir ? 'var(--accent-blue)' : 'var(--text-muted)'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              {file.is_dir ? (
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              ) : (
                <>
                  <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                  <polyline points="13 2 13 9 20 9" />
                </>
              )}
            </svg>
            <div style={{ overflow: 'hidden', minWidth: 0 }}>
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--text-primary)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {highlightMatch(file.name, query)}
              </div>
              <div
                style={{
                  fontSize: '10px',
                  color: 'var(--text-muted)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {workspace ? file.path.replace(workspace.path + '/', '') : file.path}
              </div>
            </div>
          </div>
        ))}

        {/* Content search results */}
        {contentResults.map((result, i) => (
          <div
            key={`${result.path}-${result.line_number}-${i}`}
            onClick={() => handleOpenFile(result.path, result.name)}
            style={{
              padding: '6px 12px',
              cursor: 'pointer',
              transition: 'background-color var(--transition-fast)',
              borderBottom: '1px solid var(--border-primary)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                marginBottom: '2px',
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                <polyline points="13 2 13 9 20 9" />
              </svg>
              <span
                style={{
                  fontSize: '11px',
                  color: 'var(--text-primary)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {result.name}
              </span>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginLeft: 'auto', flexShrink: 0 }}>
                :{result.line_number}
              </span>
            </div>
            <div
              style={{
                fontSize: '11px',
                color: 'var(--text-secondary)',
                fontFamily: 'var(--font-mono)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                paddingLeft: '16px',
              }}
            >
              {highlightMatch(result.line_text, query)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
