import { useParams, Link } from 'react-router-dom';

export function ChatPage() {
  const { personaId } = useParams<{ personaId: string }>();

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-4 mb-4">
        <Link to="/personas" className="text-gray-500 hover:text-gray-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Chat</h1>
          <p className="text-gray-600 mt-1">Persona ID: {personaId}</p>
        </div>
      </div>

      {/* Chat container */}
      <div className="flex-1 card flex flex-col">
        {/* Messages area */}
        <div className="flex-1 overflow-auto p-4">
          <p className="text-gray-500 text-center py-8">
            Chat messages will be displayed here.
          </p>
        </div>

        {/* Input area */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Type your message..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button className="btn btn-primary">
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
