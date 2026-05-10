export type ProviderCategory = 'official' | 'aggregator' | 'third_party' | 'cloud_provider';

export interface ProviderModel {
  id: string;
  label: string;
  isDefault?: boolean;
}

export interface ProviderPreset {
  id: string;
  name: string;
  category: ProviderCategory;
  baseUrl: string | null;
  apiKeyEnvVar: string;
  apiKeyRequired: boolean;
  models: ProviderModel[];
  flags?: Record<string, string>;
  icon?: string;
}

export interface CustomProvider {
  id: string;
  name: string;
  baseUrl: string;
  apiKey: string;
  models: ProviderModel[];
}
