import { create } from 'zustand';
import { CustomProvider } from '@/types/provider';
import { getProviderPreset, PROVIDER_PRESETS } from '@/lib/provider-presets';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

function loadString(key: string, fallback: string): string {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
}

function saveString(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch {}
}

// Migrate from legacy model storage
function migrateLegacy(): { providerId: string; modelId: string } {
  const legacyModel = localStorage.getItem('claude-model');
  if (legacyModel && !localStorage.getItem('claude-active-provider')) {
    const providerId = 'anthropic';
    saveString('claude-active-provider', providerId);
    saveString('claude-active-model', legacyModel);
    localStorage.removeItem('claude-model');
    localStorage.removeItem('claude-custom-models');
    return { providerId, modelId: legacyModel };
  }
  return {
    providerId: loadString('claude-active-provider', 'anthropic'),
    modelId: loadString('claude-active-model', 'sonnet'),
  };
}

const initial = migrateLegacy();

interface ProviderStore {
  activeProviderId: string;
  activeModelId: string;
  apiKeys: Record<string, string>;
  customBaseUrls: Record<string, string>;
  customProviders: CustomProvider[];

  setActiveProvider: (providerId: string) => void;
  setActiveModel: (modelId: string) => void;
  setApiKey: (providerId: string, apiKey: string) => void;
  setCustomBaseUrl: (providerId: string, url: string) => void;
  addCustomProvider: (provider: CustomProvider) => void;
  removeCustomProvider: (providerId: string) => void;
  getActiveEnvVars: () => Record<string, string>;
  getActiveModelString: () => string;
  getActiveProviderName: () => string;
  getActiveModelLabel: () => string;
}

export const useProviderStore = create<ProviderStore>((set, get) => ({
  activeProviderId: initial.providerId,
  activeModelId: initial.modelId,
  apiKeys: loadJson('claude-api-keys', {}),
  customBaseUrls: loadJson('claude-custom-base-urls', {}),
  customProviders: loadJson('claude-custom-providers', []),

  setActiveProvider: (providerId) => {
    saveString('claude-active-provider', providerId);
    // When switching providers, select the default model for that provider
    const preset = getProviderPreset(providerId);
    const custom = get().customProviders.find((p) => p.id === providerId);
    const provider = preset || custom;
    const defaultModel = provider?.models.find((m) => m.isDefault) || provider?.models[0];
    const modelId = defaultModel?.id || '';
    saveString('claude-active-model', modelId);
    set({ activeProviderId: providerId, activeModelId: modelId });
  },

  setActiveModel: (modelId) => {
    saveString('claude-active-model', modelId);
    set({ activeModelId: modelId });
  },

  setApiKey: (providerId, apiKey) => {
    const updated = { ...get().apiKeys, [providerId]: apiKey };
    saveJson('claude-api-keys', updated);
    set({ apiKeys: updated });
  },

  setCustomBaseUrl: (providerId, url) => {
    const updated = { ...get().customBaseUrls, [providerId]: url };
    saveJson('claude-custom-base-urls', updated);
    set({ customBaseUrls: updated });
  },

  addCustomProvider: (provider) => {
    const updated = [...get().customProviders, provider];
    saveJson('claude-custom-providers', updated);
    set({ customProviders: updated });
  },

  removeCustomProvider: (providerId) => {
    const updated = get().customProviders.filter((p) => p.id !== providerId);
    saveJson('claude-custom-providers', updated);
    const changes: Partial<ProviderStore> = { customProviders: updated };
    // If the removed provider was active, switch to anthropic
    if (get().activeProviderId === providerId) {
      changes.activeProviderId = 'anthropic';
      changes.activeModelId = 'sonnet';
      saveString('claude-active-provider', 'anthropic');
      saveString('claude-active-model', 'sonnet');
    }
    set(changes as ProviderStore);
  },

  getActiveEnvVars: () => {
    const { activeProviderId, apiKeys, customBaseUrls, customProviders } = get();
    const envVars: Record<string, string> = {};

    const preset = getProviderPreset(activeProviderId);
    const custom = customProviders.find((p) => p.id === activeProviderId);
    const provider = preset || custom;

    if (!provider) return envVars;

    // Set flags (Bedrock, Vertex, etc.)
    if (preset?.flags) {
      Object.assign(envVars, preset.flags);
    }

    // Set base URL (custom override takes precedence)
    const customUrl = customBaseUrls[activeProviderId];
    const baseUrl = customUrl || ('baseUrl' in provider ? provider.baseUrl : null);
    if (baseUrl) {
      envVars.ANTHROPIC_BASE_URL = baseUrl;
    }

    // Set API key
    const apiKey = apiKeys[activeProviderId];
    if (apiKey) {
      envVars[preset?.apiKeyEnvVar || 'ANTHROPIC_API_KEY'] = apiKey;
    }

    return envVars;
  },

  getActiveModelString: () => {
    return get().activeModelId;
  },

  getActiveProviderName: () => {
    const { activeProviderId, customProviders } = get();
    const preset = getProviderPreset(activeProviderId);
    if (preset) return preset.name;
    const custom = customProviders.find((p) => p.id === activeProviderId);
    return custom?.name || activeProviderId;
  },

  getActiveModelLabel: () => {
    const { activeProviderId, activeModelId, customProviders } = get();
    const preset = getProviderPreset(activeProviderId);
    const custom = customProviders.find((p) => p.id === activeProviderId);
    const provider = preset || custom;
    const model = provider?.models.find((m) => m.id === activeModelId);
    return model?.label || activeModelId;
  },
}));
