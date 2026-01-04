import { Link } from 'react-router-dom';

export function ServicesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Services</h1>
          <p className="text-gray-600 mt-1">Public services for feedback collection</p>
        </div>
        <Link to="/services/new" className="btn btn-primary">
          + New Service
        </Link>
      </div>

      {/* Placeholder for service list */}
      <div className="card">
        <p className="text-gray-500 text-center py-8">
          Service list will be displayed here.
        </p>
      </div>
    </div>
  );
}
