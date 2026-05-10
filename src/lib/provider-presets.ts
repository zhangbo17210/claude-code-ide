import { ProviderPreset } from '@/types/provider';

export const PROVIDER_PRESETS: ProviderPreset[] = [
  {
    id: 'anthropic',
    name: 'Anthropic',
    category: 'official',
    baseUrl: null,
    apiKeyEnvVar: 'ANTHROPIC_API_KEY',
    apiKeyRequired: false,
    models: [
      { id: 'opus', label: 'Opus' },
      { id: 'sonnet', label: 'Sonnet', isDefault: true },
      { id: 'haiku', label: 'Haiku' },
    ],
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    category: 'aggregator',
    baseUrl: 'https://openrouter.ai/api',
    apiKeyEnvVar: 'ANTHROPIC_API_KEY',
    apiKeyRequired: true,
    models: [
      { id: 'anthropic/claude-sonnet-4.6', label: 'Claude Sonnet 4.6', isDefault: true },
      { id: 'anthropic/claude-opus-4.6', label: 'Claude Opus 4.6' },
      { id: 'anthropic/claude-haiku-4.5', label: 'Claude Haiku 4.5' },
    ],
  },
  {
    id: 'siliconflow',
    name: 'SiliconFlow',
    category: 'aggregator',
    baseUrl: 'https://api.siliconflow.cn',
    apiKeyEnvVar: 'ANTHROPIC_API_KEY',
    apiKeyRequired: true,
    models: [
      { id: 'Pro/MiniMaxAI/MiniMax-M2.7', label: 'MiniMax M2.7', isDefault: true },
      { id: 'Pro/deepseek-ai/DeepSeek-V3', label: 'DeepSeek V3' },
    ],
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    category: 'third_party',
    baseUrl: 'https://api.deepseek.com/anthropic',
    apiKeyEnvVar: 'ANTHROPIC_API_KEY',
    apiKeyRequired: true,
    models: [
      { id: 'deepseek-v4-pro', label: 'DeepSeek V4 Pro', isDefault: true },
    ],
  },
  {
    id: 'bedrock',
    name: 'AWS Bedrock',
    category: 'cloud_provider',
    baseUrl: null,
    apiKeyEnvVar: 'ANTHROPIC_API_KEY',
    apiKeyRequired: false,
    models: [
      { id: 'anthropic.claude-sonnet-4.6-v1:0', label: 'Claude Sonnet 4.6', isDefault: true },
      { id: 'anthropic.claude-opus-4.6-v1:0', label: 'Claude Opus 4.6' },
    ],
    flags: { CLAUDE_CODE_USE_BEDROCK: '1' },
  },
  {
    id: 'vertex',
    name: 'Google Vertex AI',
    category: 'cloud_provider',
    baseUrl: null,
    apiKeyEnvVar: 'ANTHROPIC_API_KEY',
    apiKeyRequired: false,
    models: [
      { id: 'claude-sonnet-4.6@001', label: 'Claude Sonnet 4.6', isDefault: true },
    ],
    flags: { CLAUDE_CODE_USE_VERTEX: '1' },
  },
  {
    id: 'zhipu',
    name: 'Zhipu GLM',
    category: 'third_party',
    baseUrl: 'https://open.bigmodel.cn/api/anthropic',
    apiKeyEnvVar: 'ANTHROPIC_API_KEY',
    apiKeyRequired: true,
    models: [
      { id: 'glm-5', label: 'GLM-5', isDefault: true },
    ],
  },
  {
    id: 'kimi',
    name: 'Kimi',
    category: 'third_party',
    baseUrl: 'https://api.moonshot.cn/anthropic',
    apiKeyEnvVar: 'ANTHROPIC_API_KEY',
    apiKeyRequired: true,
    models: [
      { id: 'kimi-k2.6', label: 'Kimi K2.6', isDefault: true },
    ],
  },
];

export function getProviderPreset(id: string): ProviderPreset | undefined {
  return PROVIDER_PRESETS.find((p) => p.id === id);
}
