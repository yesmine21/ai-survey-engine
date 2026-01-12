interface ProviderSelectorProps {
  provider: string;
  model: string;
  onProviderChange: (provider: string, model: string) => void;
  disabled?: boolean;
  className?: string;
}

interface ProviderOption {
  id: string;
  name: string;
  models: { id: string; name: string }[];
  description: string;
  requiresAuth?: string;
}

const PROVIDER_OPTIONS: ProviderOption[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'GPT models (fastest, requires API key)',
    requiresAuth: 'OPENAI_API_KEY',
    models: [
      { id: 'gpt-4o', name: 'GPT-4o (Multimodal)' },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo' },
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo' },
    ],
  },
  {
    id: 'modal',
    name: 'Modal (Sauerkraut)',
    description: 'German LLM model on Modal serverless',
    requiresAuth: 'Modal token',
    models: [
      { id: 'sauerkraut', name: 'Sauerkraut' },
    ],
  },
  {
    id: 'ollama',
    name: 'Ollama',
    description: 'Local open-source models',
    models: [
      { id: 'llama2:7b', name: 'Llama 2 7B' },
      { id: 'mistral:7b', name: 'Mistral 7B' },
    ],
  },
];

export function ProviderSelector({
  provider,
  model,
  onProviderChange,
  disabled = false,
  className = '',
}: ProviderSelectorProps) {
  const selectedProvider = PROVIDER_OPTIONS.find((p) => p.id === provider) || PROVIDER_OPTIONS[0];

  const handleProviderChange = (newProviderId: string) => {
    const newProvider = PROVIDER_OPTIONS.find((p) => p.id === newProviderId);
    if (newProvider) {
      // Select first model of the new provider
      onProviderChange(newProvider.id, newProvider.models[0].id);
    }
  };

  const handleModelChange = (newModelId: string) => {
    onProviderChange(provider, newModelId);
  };

  return (
    <div className={`flex flex-col sm:flex-row gap-3 ${className}`}>
      {/* Provider Selector */}
      <div className="flex-1">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          AI Provider
        </label>
        <select
          value={provider}
          onChange={(e) => handleProviderChange(e.target.value)}
          disabled={disabled}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed text-sm"
        >
          {PROVIDER_OPTIONS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} - {p.description}
            </option>
          ))}
        </select>
      </div>

      {/* Model Selector */}
      <div className="flex-1">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Model
        </label>
        <select
          value={model}
          onChange={(e) => handleModelChange(e.target.value)}
          disabled={disabled}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed text-sm"
        >
          {selectedProvider.models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {/* Info Badge */}
      {selectedProvider.requiresAuth && (
        <div className="flex items-end">
          <div className="px-2 py-1.5 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700 whitespace-nowrap">
            🔑 Requires {selectedProvider.requiresAuth}
          </div>
        </div>
      )}
    </div>
  );
}
