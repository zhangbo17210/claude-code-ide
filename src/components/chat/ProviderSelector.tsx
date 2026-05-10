import { useState, useRef, useEffect } from 'react';
import { useProviderStore } from '@/stores/providerStore';
import { PROVIDER_PRESETS } from '@/lib/provider-presets';
import { AddProviderDialog } from './AddProviderDialog';
import { ProviderConfigDialog } from './ProviderConfigDialog';
import { ProviderCategory } from '@/types/provider';

const CATEGORY_LABELS: Record<ProviderCategory, string> = {
  official: 'Official',
  aggregator: 'Aggregator',
  third_party: 'Third Party',
  cloud_provider: 'Cloud',
};

export function ProviderSelector() {
  const {
    activeProviderId,
    activeModelId,
    setActiveProvider,
    setActiveModel,
    customProviders,
    apiKeys,
  } = useProviderStore();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [configProviderId, setConfigProviderId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const providerName = useProviderStore((s) => s.getActiveProviderName());
  const modelLabel = useProviderStore((s) => s.getActiveModelLabel());

  // Close dropdown on outside click
  useEffect(() => {
    if (!dropdownOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [dropdownOpen]);

  const handleSelectModel = (providerId: string, modelId: string) => {
    const preset = PROVIDER_PRESETS.find((p) => p.id === providerId);
    // If provider requires API key and none is set, open config dialog instead
    if (preset?.apiKeyRequired && !apiKeys[providerId]) {
      setConfigProviderId(providerId);
      setDropdownOpen(false);
      return;
    }
    if (providerId !== activeProviderId) {
      setActiveProvider(providerId);
    }
    setActiveModel(modelId);
    setDropdownOpen(false);
  };

  const handleOpenConfig = (providerId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setConfigProviderId(providerId);
    setDropdownOpen(false);
  };

  const displayText = activeProviderId === 'anthropic'
    ? modelLabel
    : `${providerName} / ${modelLabel}`;

  // Build provider groups
  const presetGroups = PROVIDER_PRESETS.map((preset) => ({
    id: preset.id,
    name: preset.name,
    category: preset.category,
    models: preset.models,
    apiKeyRequired: preset.apiKeyRequired,
    isCustom: false,
  }));

  const customGroups = customProviders.map((cp) => ({
    id: cp.id,
    name: cp.name,
    category: 'third_party' as ProviderCategory,
    models: cp.models,
    apiKeyRequired: true,
    isCustom: true,
  }));

  const allGroups = [...presetGroups, ...customGroups];

  return (
    <>
      <div ref={dropdownRef} style={{ position: 'relative' }}>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '2px 8px',
            fontSize: '11px',
            color: 'var(--text-secondary)',
            backgroundColor: 'var(--bg-tertiary)',
            border: '1px solid var(--border-secondary)',
            borderRadius: '10px',
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
            fontFamily: 'var(--font-ui)',
            maxWidth: '200px',
            overflow: 'hidden',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--accent-primary)';
            e.currentTarget.style.color = 'var(--text-primary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-secondary)';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
        >
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {displayText}
          </span>
          <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {/* Dropdown */}
        {dropdownOpen && (
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              marginTop: '4px',
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-secondary)',
              borderRadius: '8px',
              padding: '4px',
              minWidth: '240px',
              maxHeight: '400px',
              overflowY: 'auto',
              zIndex: 100,
              boxShadow: 'var(--shadow-md)',
              animation: 'fadeIn 0.1s ease',
            }}
          >
            {allGroups.map((group, gi) => {
              const hasKey = Boolean(apiKeys[group.id]);
              const showWarning = group.apiKeyRequired && !hasKey;

              return (
                <div key={group.id}>
                  {gi > 0 && (
                    <div style={{ height: '1px', backgroundColor: 'var(--border-primary)', margin: '4px 0' }} />
                  )}
                  {/* Provider header */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '4px 8px 2px',
                    }}
                  >
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', flex: 1 }}>
                      {group.name}
                    </span>
                    {showWarning && (
                      <span
                        title="API key not configured"
                        style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--accent-yellow)',
                          flexShrink: 0,
                        }}
                      />
                    )}
                    {group.id !== 'anthropic' && (
                      <button
                        onClick={(e) => handleOpenConfig(group.id, e)}
                        title="Configure provider"
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'var(--text-muted)',
                          padding: '2px',
                          display: 'flex',
                          alignItems: 'center',
                          borderRadius: '3px',
                          transition: 'color var(--transition-fast)',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="3" />
                          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                        </svg>
                      </button>
                    )}
                  </div>

                  {/* Models */}
                  {group.models.map((model) => {
                    const isActive = group.id === activeProviderId && model.id === activeModelId;
                    return (
                      <button
                        key={`${group.id}-${model.id}`}
                        onClick={() => handleSelectModel(group.id, model.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          width: '100%',
                          padding: '5px 10px',
                          fontSize: '12px',
                          color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                          backgroundColor: isActive ? 'var(--bg-active)' : 'transparent',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          textAlign: 'left',
                          fontFamily: 'var(--font-ui)',
                          transition: 'background-color var(--transition-fast)',
                        }}
                        onMouseEnter={(e) => {
                          if (!isActive) e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
                        }}
                        onMouseLeave={(e) => {
                          if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        {isActive && (
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--accent-primary)', flexShrink: 0 }} />
                        )}
                        {!isActive && <span style={{ width: '6px', flexShrink: 0 }} />}
                        <span>{model.label}</span>
                        {model.isDefault && (
                          <span style={{ fontSize: '9px', color: 'var(--text-muted)', marginLeft: 'auto' }}>default</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}

            {/* Divider */}
            <div style={{ height: '1px', backgroundColor: 'var(--border-primary)', margin: '4px 0' }} />

            {/* Add provider button */}
            <button
              onClick={() => {
                setDropdownOpen(false);
                setAddDialogOpen(true);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                width: '100%',
                padding: '6px 10px',
                fontSize: '12px',
                color: 'var(--accent-primary)',
                backgroundColor: 'transparent',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                textAlign: 'left',
                fontFamily: 'var(--font-ui)',
                transition: 'background-color var(--transition-fast)',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-hover)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add Provider...
            </button>
          </div>
        )}
      </div>

      <AddProviderDialog
        open={addDialogOpen}
        onClose={() => setAddDialogOpen(false)}
      />

      {configProviderId && (
        <ProviderConfigDialog
          open={true}
          providerId={configProviderId}
          onClose={() => setConfigProviderId(null)}
        />
      )}
    </>
  );
}
