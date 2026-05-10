import { useState, useRef, useEffect } from 'react';
import { useGitStore } from '@/stores/gitStore';
import { GitBranch } from '@/types/git';

interface BranchSelectorProps {
  workspacePath: string;
}

export function BranchSelector({ workspacePath }: BranchSelectorProps) {
  const { branches, checkout, createBranch, refreshBranches } = useGitStore();
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const current = branches.find((b) => b.is_current);
  const localBranches = branches.filter((b) => !b.is_remote);
  const remoteBranches = branches.filter((b) => b.is_remote);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setCreating(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  useEffect(() => {
    if (creating && inputRef.current) {
      inputRef.current.focus();
    }
  }, [creating]);

  const handleCheckout = async (branch: GitBranch) => {
    try {
      await checkout(workspacePath, branch.name);
      setOpen(false);
    } catch (e) {
      console.error('Checkout failed:', e);
    }
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    try {
      await createBranch(workspacePath, newName.trim());
      setNewName('');
      setCreating(false);
      setOpen(false);
    } catch (e) {
      console.error('Create branch failed:', e);
    }
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => {
          setOpen(!open);
          if (!open) refreshBranches(workspacePath);
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          width: '100%',
          padding: '4px 8px',
          fontSize: '12px',
          color: 'var(--text-primary)',
          backgroundColor: 'transparent',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontFamily: 'var(--font-ui)',
          textAlign: 'left',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-hover)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
          <line x1="6" y1="3" x2="6" y2="15" />
          <circle cx="18" cy="6" r="3" />
          <circle cx="6" cy="18" r="3" />
          <path d="M18 9a9 9 0 0 1-9 9" />
        </svg>
        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {current?.name || 'No branch'}
        </span>
        <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            marginTop: '2px',
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border-secondary)',
            borderRadius: '6px',
            padding: '4px',
            maxHeight: '300px',
            overflowY: 'auto',
            zIndex: 50,
            boxShadow: 'var(--shadow-md)',
          }}
        >
          {/* Local branches */}
          <div style={{ padding: '2px 8px', fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Local
          </div>
          {localBranches.map((branch) => (
            <button
              key={branch.name}
              onClick={() => handleCheckout(branch)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                width: '100%',
                padding: '4px 8px',
                fontSize: '12px',
                color: branch.is_current ? 'var(--text-primary)' : 'var(--text-secondary)',
                backgroundColor: branch.is_current ? 'var(--bg-active)' : 'transparent',
                border: 'none',
                borderRadius: '4px',
                cursor: branch.is_current ? 'default' : 'pointer',
                textAlign: 'left',
                fontFamily: 'var(--font-mono)',
              }}
              onMouseEnter={(e) => {
                if (!branch.is_current) e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
              }}
              onMouseLeave={(e) => {
                if (!branch.is_current) e.currentTarget.style.backgroundColor = branch.is_current ? 'var(--bg-active)' : 'transparent';
              }}
            >
              {branch.is_current && (
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--accent-primary)', flexShrink: 0 }} />
              )}
              {!branch.is_current && <span style={{ width: '6px', flexShrink: 0 }} />}
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{branch.name}</span>
            </button>
          ))}

          {/* Remote branches */}
          {remoteBranches.length > 0 && (
            <>
              <div style={{ height: '1px', backgroundColor: 'var(--border-primary)', margin: '4px 0' }} />
              <div style={{ padding: '2px 8px', fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Remote
              </div>
              {remoteBranches.map((branch) => (
                <button
                  key={branch.name}
                  onClick={() => handleCheckout(branch)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    width: '100%',
                    padding: '4px 8px',
                    fontSize: '12px',
                    color: 'var(--text-secondary)',
                    backgroundColor: 'transparent',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontFamily: 'var(--font-mono)',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-hover)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                >
                  <span style={{ width: '6px', flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{branch.name}</span>
                </button>
              ))}
            </>
          )}

          <div style={{ height: '1px', backgroundColor: 'var(--border-primary)', margin: '4px 0' }} />

          {/* Create branch */}
          {creating ? (
            <div style={{ padding: '4px 8px', display: 'flex', gap: '4px' }}>
              <input
                ref={inputRef}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreate();
                  if (e.key === 'Escape') { setCreating(false); setNewName(''); }
                }}
                placeholder="Branch name..."
                style={{
                  flex: 1,
                  padding: '3px 6px',
                  fontSize: '12px',
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-secondary)',
                  borderRadius: '4px',
                  outline: 'none',
                  fontFamily: 'var(--font-mono)',
                }}
              />
              <button
                onClick={handleCreate}
                style={{
                  padding: '3px 8px',
                  fontSize: '11px',
                  backgroundColor: 'var(--accent-primary)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                Create
              </button>
            </div>
          ) : (
            <button
              onClick={() => setCreating(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                width: '100%',
                padding: '4px 8px',
                fontSize: '12px',
                color: 'var(--accent-primary)',
                backgroundColor: 'transparent',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                textAlign: 'left',
                fontFamily: 'var(--font-ui)',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Create new branch
            </button>
          )}
        </div>
      )}
    </div>
  );
}
