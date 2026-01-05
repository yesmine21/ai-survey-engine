interface DraftRestorePromptProps {
  savedAt: Date | null;
  onRestore: () => void;
  onDiscard: () => void;
}

export function DraftRestorePrompt({
  savedAt,
  onRestore,
  onDiscard,
}: DraftRestorePromptProps) {
  const timeAgo = savedAt ? getTimeAgo(savedAt) : 'recently';

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <svg
            className="w-5 h-5 text-blue-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-medium text-blue-800">
            Unsaved draft found
          </h3>
          <p className="text-sm text-blue-600 mt-1">
            You have an unsaved draft from {timeAgo}. Would you like to restore it?
          </p>
          <div className="flex gap-3 mt-3">
            <button
              onClick={onRestore}
              className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Restore draft
            </button>
            <button
              onClick={onDiscard}
              className="px-3 py-1.5 text-sm font-medium text-blue-700 hover:text-blue-800"
            >
              Start fresh
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  if (diffDays === 1) return 'yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString();
}
