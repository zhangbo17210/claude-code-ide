import { useState, useRef, useEffect } from 'react';
import { useProviderStore } from '@/stores/providerStore';
import { ProviderModel } from '@/types/provider';

interface AddProviderDialogProps {
  open: boolean;
  onClose: () => void;
}

export function AddProviderDialog({ open, onClose }: AddProviderDialogProps) {
  const addCustomProvider = useProviderStore((s) => s.addCustomProvider);
  const setActiveProvider = useProviderStore((s) => s.setActiveProvider);

  const [name, setName] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [modelsText, setModelsText] = useState('');
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = () => {
    const trimmedName = name.trim();
    const trimmedUrl = baseUrl.trim();
    const trimmedModels = modelsText.trim();

    if (!trimmedName || !trimmedUrl) return;

    const models: ProviderModel[] = trimmedModels
      ? trimmedModels.split('\n').map((line, i) => ({
          id: line.trim(),
          label: line.trim(),
          isDefault: i === 0,
        })).filter((m) => m.id)
      : [{ id: 'default', label: 'Default Model', isDefault: true }];

    const id = `custom-${Date.now()}`;
    addCustomProvider({
      id,
      name: trimmedName,
      baseUrl: trimmedUrl,
      apiKey: apiKey.trim(),
      models,
    });

    // Set the API key for this provider
    useProviderStore.getState().setApiKey(id, apiKey.trim());

    // Switch to the new provider
    setActiveProvider(id);

    // Reset form
    setName('');
    setBaseUrl('');
    setApiKey('');
    setModelsText('');
    onClose();
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '6px 8px',
    fontSize: '12px',
    backgroundColor: 'var(--bg-primary)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-secondary)',
    borderRadius: '4px',
    outline: 'none',
    fontFamily: 'var(--font-ui)',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '11px',
    color: 'var(--text-secondary)',
    marginBottom: '4px',
    display: 'block',
  };

  return (
    <div
      ref={overlayRef}
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 200,
        animation: 'fadeIn 0.15s ease',
      }}
    >
      <div
        style={{
          backgroundColor: 'var(--bg-elevated)',
          border: '1px solid var(--border-secondary)',
          borderRadius: '10px',
          padding: '20px',
          width: '380px',
          maxHeight: '80vh',
          overflowY: 'auto',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px' }}>
          Add Provider
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label style={labelStyle}>Provider Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. My API Provider"
              style={inputStyle}
              autoFocus
            />
          </div>

          <div>
            <label style={labelStyle}>API Base URL</label>
            <input
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://api.example.com"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Models (one per line, first is default)</label>
            <textarea
              value={modelsText}
              onChange={(e) => setModelsText(e.target.value)}
              placeholder={'claude-sonnet-4.6\nclaude-opus-4.6'}
              rows={3}
              style={{
                ...inputStyle,
                resize: 'vertical',
                fontFamily: 'var(--font-mono)',
              }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginTop: '16px', justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            style={{
              padding: '6px 14px',
              fontSize: '12px',
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-secondary)',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontFamily: 'var(--font-ui)',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!name.trim() || !baseUrl.trim()}
            style={{
              padding: '6px 14px',
              fontSize: '12px',
              backgroundColor: name.trim() && baseUrl.trim() ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
              color: name.trim() && baseUrl.trim() ? '#fff' : 'var(--text-muted)',
              border: 'none',
              borderRadius: '6px',
              cursor: name.trim() && baseUrl.trim() ? 'pointer' : 'default',
              fontFamily: 'var(--font-ui)',
            }}
          >
            Add Provider
          </button>
        </div>
      </div>
    </div>
  );
}
