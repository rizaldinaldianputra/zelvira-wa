import { apiClient } from '../lib/axios';

export interface AiModel {
  id: string;
  name: string;
  provider: string;
  category: 'fast' | 'balanced' | 'value' | 'advanced' | 'flagship';
  badge: string;
  description: string;
  contextWindow: string;
  isDefault: boolean;
}

export interface DeviceAiSetting {
  id?: number;
  deviceId?: number;
  isEnabled: boolean;
  selectedModel: string;
  systemPrompt: string;
  temperature: number;
  maxHistoryTurns: number;
  triggerMode: 'ALL' | 'UNKNOWN_ONLY';
  geminiApiKey?: string;
  openaiApiKey?: string;
  deepseekApiKey?: string;
  groqApiKey?: string;
  anthropicApiKey?: string;
  nvidiaApiKey?: string;
  customBaseUrl?: string;
  customApiKey?: string;
  customModelName?: string;
  useCustomRouter?: boolean;
  updatedAt?: string;
}

export const aiService = {
  getModels: async (): Promise<AiModel[]> => {
    const response = await apiClient.get('/v1/ai/models');
    return response.data;
  },

  getDeviceSetting: async (deviceId: number): Promise<DeviceAiSetting> => {
    const response = await apiClient.get(`/v1/ai/settings/${deviceId}`);
    return response.data;
  },

  updateDeviceSetting: async (deviceId: number, data: Partial<DeviceAiSetting>): Promise<DeviceAiSetting> => {
    const response = await apiClient.put(`/v1/ai/settings/${deviceId}`, data);
    return response.data;
  },

  testChat: async (data: {
    model: string;
    systemPrompt: string;
    message: string;
    temperature?: number;
    apiKey?: string;
    apiBase?: string;
  }): Promise<{ status: string; model: string; reply: string }> => {
    const response = await apiClient.post('/v1/ai/test', data);
    return response.data;
  },

  clearHistory: async (sessionId: string, senderNumber: string): Promise<void> => {
    await apiClient.delete(`/v1/ai/history/${sessionId}/${senderNumber}`);
  },
};
