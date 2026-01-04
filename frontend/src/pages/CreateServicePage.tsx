import { Link } from 'react-router-dom';

export function CreateServicePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/services" className="text-gray-500 hover:text-gray-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Service</h1>
          <p className="text-gray-600 mt-1">Define a new public service</p>
        </div>
      </div>

      <div className="card">
        <p className="text-gray-500 text-center py-8">
          Service creation form will be displayed here.
        </p>
      </div>
    </div>
  );
}
