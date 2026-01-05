interface ServiceContextBannerProps {
  context: string;
  onEdit: () => void;
}

export function ServiceContextBanner({ context, onEdit }: ServiceContextBannerProps) {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-3">
      <div className="text-blue-500 mt-0.5">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-blue-800">Service Context</p>
        <p className="text-sm text-blue-700 mt-0.5 line-clamp-2">{context}</p>
      </div>
      <button
        onClick={onEdit}
        className="text-blue-600 hover:text-blue-800 text-sm font-medium flex-shrink-0"
      >
        Edit
      </button>
    </div>
  );
}

interface ServiceContextModalProps {
  isOpen: boolean;
  context: string;
  onSave: (context: string) => void;
  onClose: () => void;
}

export function ServiceContextModal({ isOpen, context, onSave, onClose }: ServiceContextModalProps) {
  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newContext = formData.get('context') as string;
    if (newContext.trim()) {
      onSave(newContext.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full">
        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Set Service Context
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Describe the service you want feedback on. This context will be shared with the persona for all messages in this conversation.
            </p>
            <textarea
              name="context"
              defaultValue={context}
              placeholder="e.g., A new mobile app for citizens to report road maintenance issues..."
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
            />
          </div>
          <div className="px-6 py-4 bg-gray-50 rounded-b-xl flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Save Context
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
