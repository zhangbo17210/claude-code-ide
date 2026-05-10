import { useState, useEffect, useRef } from 'react';
import { useProviderStore } from '@/stores/providerStore';
import { getProviderPreset } from '@/lib/provider-presets';

interface ProviderConfigDialogProps {
  open: boolean;
  providerId: string;
  onClose: () => void;
}

export function ProviderConfigDialog({ open, providerId, onClose }: ProviderConfigDialogProps) {
  const { apiKeys, customBaseUrls, customProviders, setApiKey, setCustomBaseUrl } = useProviderStore();

  const preset = getProviderPreset(providerId);
  const custom = customProviders.find((p) => p.id === providerId);
  const provider = preset || custom;

  const [key, setKey] = useState('');
  const [url, setUrl] = useState('');
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && provider) {
      setKey(apiKeys[providerId] || '');
      setUrl(customBaseUrls[providerId] || ('baseUrl' in provider ? provider.baseUrl || '' : ''));
    }
  }, [open, providerId]);

  useEffect(() => {
    if (!open) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [open, onClose]);

  if (!open || !provider) return null;

  const isOfficial = preset?.category === 'official';
  const needsKey = preset ? preset.apiKeyRequired : true;
  const hasKey = Boolean(apiKeys[providerId]);

  const handleSave = () => {
    setApiKey(providerId, key.trim());
    if (preset && url.trim() !== (preset.baseUrl || '')) {
      setCustomBaseUrl(providerId, url.trim());
    }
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
          width: '360px',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
          {provider.name}
        </h3>
        <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '16px' }}>
          {isOfficial ? 'Uses Anthropic OAuth — no API key needed' : `Configure API key and endpoint for ${provider.name}`}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {!isOfficial && (
            <div>
              <label style={labelStyle}>API Base URL</label>
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={('baseUrl' in provider ? provider.baseUrl : '') || 'https://...'}
                style={inputStyle}
              />
              {preset?.baseUrl && (
                <p style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '3px' }}>
                  Default: {preset.baseUrl}
                </p>
              )}
            </div>
          )}

          {!isOfficial && (
            <div>
              <label style={labelStyle}>
                API Key
                {needsKey && !hasKey && (
                  <span style={{ color: 'var(--accent-red)', marginLeft: '6px' }}>Required</span>
                )}
              </label>
              <input
                type="password"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="sk-..."
                style={inputStyle}
              />
            </div>
          )}

          {isOfficial && (
            <div
              style={{
                padding: '10px',
                backgroundColor: 'var(--bg-primary)',
                borderRadius: '6px',
                border: '1px solid var(--border-primary)',
                fontSize: '12px',
                color: 'var(--text-secondary)',
                lineHeight: '1.5',
              }}
            >
              Anthropic Official uses your existing Claude Code login. No API key configuration is needed.
            </div>
          )}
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
          {!isOfficial && (
            <button
              onClick={handleSave}
              style={{
                padding: '6px 14px',
                fontSize: '12px',
                backgroundColor: 'var(--accent-primary)',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontFamily: 'var(--font-ui)',
              }}
            >
              Save
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
