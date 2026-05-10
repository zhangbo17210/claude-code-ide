import { useState, useEffect, useCallback } from 'react';
import { useGitStore } from '@/stores/gitStore';
import { useWorkspaceStore } from '@/stores/workspaceStore';
import { GitFileStatus, getStatusColor } from '@/types/git';
import { BranchSelector } from './BranchSelector';
import { COMMIT_TEMPLATES } from '@/lib/commit-templates';

export function GitPanel() {
  const workspace = useWorkspaceStore((s) => s.workspace);
  const workspacePath = workspace?.path;
  const {
    files,
    commits,
    loading,
    error,
    generatingMessage,
    selectedTemplate,
    refresh,
    refreshBranches,
    refreshLog,
    stage,
    unstage,
    discard,
    commit,
    push,
    pull,
    setTemplate,
    generateCommitMessage,
  } = useGitStore();

  const [commitMsg, setCommitMsg] = useState('');
  const [showLog, setShowLog] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const staged = files.filter((f) => f.staged);
  const unstaged = files.filter((f) => !f.staged);

  useEffect(() => {
    if (!workspacePath) return;
    refresh(workspacePath);
    refreshBranches(workspacePath);
    refreshLog(workspacePath);
  }, [workspacePath]);

  const doAction = useCallback(async (name: string, fn: () => Promise<any>) => {
    if (!workspacePath) return;
    setActionLoading(name);
    try {
      await fn();
    } catch (e) {
      console.error(`${name} failed:`, e);
    } finally {
      setActionLoading(null);
    }
  }, [workspacePath]);

  const handleStageAll = () => doAction('stage', () => stage(workspacePath!, unstaged.map((f) => f.path)));
  const handleUnstageAll = () => doAction('unstage', () => unstage(workspacePath!, staged.map((f) => f.path)));

  const handleCommit = () => {
    if (!commitMsg.trim() || !workspacePath) return;
    doAction('commit', async () => {
      await commit(workspacePath, commitMsg.trim());
      setCommitMsg('');
    });
  };

  const handlePush = () => doAction('push', () => push(workspacePath!));
  const handlePull = () => doAction('pull', () => pull(workspacePath!));
  const handleRefresh = () => {
    if (!workspacePath) return;
    refresh(workspacePath);
    refreshBranches(workspacePath);
    refreshLog(workspacePath);
  };

  const handleStageFile = (f: GitFileStatus) => doAction(`stage-${f.path}`, () => stage(workspacePath!, [f.path]));
  const handleUnstageFile = (f: GitFileStatus) => doAction(`unstage-${f.path}`, () => unstage(workspacePath!, [f.path]));
  const handleDiscardFile = (f: GitFileStatus) => doAction(`discard-${f.path}`, () => discard(workspacePath!, [f.path]));

  const handleGenerate = async () => {
    if (!workspacePath || generatingMessage) return;
    try {
      const msg = await generateCommitMessage(workspacePath);
      setCommitMsg(msg);
    } catch (e) {
      console.error('Generate commit message failed:', e);
    }
  };

  if (!workspacePath) {
    return (
      <div style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '12px', textAlign: 'center' }}>
        Open a workspace to use Git
      </div>
    );
  }

  const btnStyle: React.CSSProperties = {
    padding: '4px 8px',
    fontSize: '11px',
    color: 'var(--text-secondary)',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontFamily: 'var(--font-ui)',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '8px 8px 0', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
          <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Source Control
          </span>
          <div style={{ display: 'flex', gap: '2px' }}>
            <button
              onClick={handleRefresh}
              disabled={!!actionLoading}
              style={btnStyle}
              title="Refresh"
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
            </button>
            <button
              onClick={handlePull}
              disabled={!!actionLoading}
              style={btnStyle}
              title="Pull"
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <polyline points="19 12 12 19 5 12" />
              </svg>
            </button>
            <button
              onClick={handlePush}
              disabled={!!actionLoading}
              style={btnStyle}
              title="Push"
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="19" x2="12" y2="5" />
                <polyline points="5 12 12 5 19 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Branch selector */}
        <BranchSelector workspacePath={workspacePath} />
      </div>

      {/* Scrollable content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 8px 8px' }}>
        {/* Commit area */}
        <div style={{ margin: '8px 0' }}>
          {/* Template selector */}
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '6px' }}>
            {COMMIT_TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() => setTemplate(t.id)}
                style={{
                  padding: '2px 8px',
                  fontSize: '10px',
                  color: selectedTemplate === t.id ? 'var(--text-primary)' : 'var(--text-muted)',
                  backgroundColor: selectedTemplate === t.id ? 'var(--bg-active)' : 'var(--bg-tertiary)',
                  border: selectedTemplate === t.id ? '1px solid var(--accent-primary)' : '1px solid transparent',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-ui)',
                  transition: 'all var(--transition-fast)',
                }}
              >
                {t.name}
              </button>
            ))}
          </div>

          {/* Textarea with AI button */}
          <div style={{ position: 'relative' }}>
            <textarea
              value={commitMsg}
              onChange={(e) => setCommitMsg(e.target.value)}
              placeholder="Commit message..."
              rows={2}
              style={{
                width: '100%',
                padding: '6px 32px 6px 8px',
                fontSize: '12px',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-secondary)',
                borderRadius: '4px',
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'var(--font-ui)',
                minHeight: '40px',
                boxSizing: 'border-box',
              }}
            />
            <button
              onClick={handleGenerate}
              disabled={generatingMessage || staged.length === 0}
              title={staged.length === 0 ? 'Stage files first' : 'AI generate commit message'}
              style={{
                position: 'absolute',
                top: '6px',
                right: '6px',
                padding: '4px',
                backgroundColor: 'transparent',
                border: 'none',
                borderRadius: '4px',
                cursor: generatingMessage || staged.length === 0 ? 'default' : 'pointer',
                color: generatingMessage ? 'var(--accent-primary)' : staged.length > 0 ? 'var(--text-muted)' : 'var(--text-muted)',
                opacity: staged.length === 0 ? 0.4 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'color var(--transition-fast)',
              }}
              onMouseEnter={(e) => {
                if (!generatingMessage && staged.length > 0) e.currentTarget.style.color = 'var(--accent-primary)';
              }}
              onMouseLeave={(e) => {
                if (!generatingMessage) e.currentTarget.style.color = 'var(--text-muted)';
              }}
            >
              {generatingMessage ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'spin 1s linear infinite' }}>
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2z" />
                </svg>
              )}
            </button>
          </div>

          <button
            onClick={handleCommit}
            disabled={!commitMsg.trim() || staged.length === 0 || !!actionLoading || generatingMessage}
            style={{
              width: '100%',
              padding: '5px 0',
              marginTop: '4px',
              fontSize: '12px',
              fontWeight: 500,
              color: commitMsg.trim() && staged.length > 0 ? '#fff' : 'var(--text-muted)',
              backgroundColor: commitMsg.trim() && staged.length > 0 ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
              border: 'none',
              borderRadius: '4px',
              cursor: commitMsg.trim() && staged.length > 0 ? 'pointer' : 'default',
              fontFamily: 'var(--font-ui)',
            }}
          >
            {actionLoading === 'commit' ? 'Committing...' : `Commit${staged.length > 0 ? ` (${staged.length})` : ''}`}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div style={{ padding: '6px 8px', fontSize: '11px', color: 'var(--accent-red)', backgroundColor: 'var(--bg-primary)', borderRadius: '4px', marginBottom: '8px' }}>
            {error}
          </div>
        )}

        {/* Staged changes */}
        {staged.length > 0 && (
          <FileGroup
            title="Staged Changes"
            count={staged.length}
            files={staged}
            onAction={handleUnstageFile}
            actionLabel="U"
            actionTitle="Unstage"
            workspacePath={workspacePath}
          />
        )}

        {/* Unstaged changes */}
        {unstaged.length > 0 && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Changes
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)', backgroundColor: 'var(--bg-tertiary)', padding: '0 5px', borderRadius: '8px' }}>
                  {unstaged.length}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '2px' }}>
                <button
                  onClick={handleStageAll}
                  style={btnStyle}
                  title="Stage All"
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-hover)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </button>
              </div>
            </div>
            {unstaged.map((f) => (
              <FileItem
                key={f.path + '-unstaged'}
                file={f}
                workspacePath={workspacePath}
                onStage={() => handleStageFile(f)}
                onDiscard={() => handleDiscardFile(f)}
              />
            ))}
          </div>
        )}

        {/* Empty state */}
        {staged.length === 0 && unstaged.length === 0 && !loading && (
          <div style={{ padding: '16px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
            No changes
          </div>
        )}

        {loading && (
          <div style={{ padding: '8px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '11px' }}>
            Loading...
          </div>
        )}

        {/* Recent commits */}
        <div style={{ marginTop: '12px' }}>
          <button
            onClick={() => setShowLog(!showLog)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              fontWeight: 600,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '2px 0',
              fontFamily: 'var(--font-ui)',
            }}
          >
            <svg
              width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              style={{ transform: showLog ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.15s' }}
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
            Recent Commits
          </button>
          {showLog && (
            <div style={{ marginTop: '4px' }}>
              {commits.map((c) => (
                <div
                  key={c.hash}
                  style={{
                    padding: '4px 0',
                    borderBottom: '1px solid var(--border-primary)',
                  }}
                >
                  <div style={{ fontSize: '12px', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {c.message}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '1px' }}>
                    {c.author} · {new Date(c.date).toLocaleDateString()}
                  </div>
                </div>
              ))}
              {commits.length === 0 && (
                <div style={{ padding: '8px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '11px' }}>
                  No commits
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// File group component
function FileGroup({
  title,
  count,
  files,
  onAction,
  actionLabel,
  actionTitle,
  workspacePath,
}: {
  title: string;
  count: number;
  files: GitFileStatus[];
  onAction: (f: GitFileStatus) => void;
  actionLabel: string;
  actionTitle: string;
  workspacePath: string;
}) {
  return (
    <div style={{ marginBottom: '8px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
        <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {title}
        </span>
        <span style={{ fontSize: '10px', color: 'var(--text-muted)', backgroundColor: 'var(--bg-tertiary)', padding: '0 5px', borderRadius: '8px' }}>
          {count}
        </span>
      </div>
      {files.map((f) => (
        <FileItem
          key={f.path + '-staged'}
          file={f}
          workspacePath={workspacePath}
          onAction={() => onAction(f)}
          actionLabel={actionLabel}
          actionTitle={actionTitle}
        />
      ))}
    </div>
  );
}

// File item component
function FileItem({
  file,
  workspacePath,
  onStage,
  onDiscard,
  onAction,
  actionLabel,
  actionTitle,
}: {
  file: GitFileStatus;
  workspacePath: string;
  onStage?: () => void;
  onDiscard?: () => void;
  onAction?: () => void;
  actionLabel?: string;
  actionTitle?: string;
}) {
  const [hovered, setHovered] = useState(false);
  const getDiff = useGitStore((s) => s.getDiff);
  const fileName = file.path.split('/').pop() || file.path;
  const dir = file.path.includes('/') ? file.path.substring(0, file.path.lastIndexOf('/')) : '';

  const handleClick = async () => {
    try {
      const diff = await getDiff(workspacePath, file.path, file.staged);
      const { useEditorStore } = await import('@/stores/editorStore');
      const { openFile } = useEditorStore.getState();
      openFile(`git-diff://${file.path}`, `${fileName} (diff)`, diff || 'No changes', 'diff');
    } catch (e) {
      console.error('Failed to get diff:', e);
    }
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '2px 4px',
        borderRadius: '3px',
        cursor: 'pointer',
        backgroundColor: hovered ? 'var(--bg-hover)' : 'transparent',
      }}
      onClick={handleClick}
    >
      <span
        style={{
          fontSize: '10px',
          fontWeight: 600,
          color: getStatusColor(file.status),
          minWidth: '14px',
          textAlign: 'center',
          fontFamily: 'var(--font-mono)',
        }}
      >
        {file.status}
      </span>
      <span style={{ flex: 1, fontSize: '12px', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {fileName}
      </span>
      {dir && (
        <span style={{ fontSize: '10px', color: 'var(--text-muted)', flexShrink: 0 }}>
          {dir}
        </span>
      )}
      {hovered && (
        <div style={{ display: 'flex', gap: '2px', flexShrink: 0 }}>
          {onStage && (
            <button
              onClick={(e) => { e.stopPropagation(); onStage(); }}
              title="Stage"
              style={{
                padding: '1px 4px',
                fontSize: '10px',
                color: 'var(--accent-green)',
                backgroundColor: 'transparent',
                border: 'none',
                borderRadius: '3px',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-active)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              +</button>
          )}
          {onDiscard && (
            <button
              onClick={(e) => { e.stopPropagation(); onDiscard(); }}
              title="Discard"
              style={{
                padding: '1px 4px',
                fontSize: '10px',
                color: 'var(--accent-red)',
                backgroundColor: 'transparent',
                border: 'none',
                borderRadius: '3px',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-active)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              ↶</button>
          )}
          {onAction && actionLabel && (
            <button
              onClick={(e) => { e.stopPropagation(); onAction(); }}
              title={actionTitle}
              style={{
                padding: '1px 4px',
                fontSize: '10px',
                color: 'var(--accent-yellow)',
                backgroundColor: 'transparent',
                border: 'none',
                borderRadius: '3px',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-active)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              {actionLabel}</button>
          )}
        </div>
      )}
    </div>
  );
}
