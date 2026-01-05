import { Link } from 'react-router-dom';
import type { Service } from '../../types';

interface ServiceCardProps {
  service: Service;
}

const statusColors = {
  draft: 'bg-gray-100 text-gray-700',
  active: 'bg-green-100 text-green-700',
  completed: 'bg-blue-100 text-blue-700',
};

const statusLabels = {
  draft: 'Draft',
  active: 'Active',
  completed: 'Completed',
};

export function ServiceCard({ service }: ServiceCardProps) {
  const formattedDate = new Date(service.updated_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <Link
      to={`/services/${service.id}`}
      className="card hover:shadow-lg transition-shadow duration-200 block"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {/* Service Icon */}
          <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
            <svg
              className="w-5 h-5 text-indigo-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{service.name}</h3>
            <span className="text-xs text-gray-500">{service.id}</span>
          </div>
        </div>
        {/* Status Badge */}
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[service.status]}`}
        >
          {statusLabels[service.status]}
        </span>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{service.description}</p>

      {/* Prompt Preview */}
      {service.prompt && (
        <div className="bg-gray-50 rounded-lg p-3 mb-4">
          <p className="text-xs text-gray-500 mb-1">Feedback Prompt</p>
          <p className="text-sm text-gray-700 line-clamp-2">{service.prompt}</p>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <span>{service.persona_ids.length} personas</span>
        </div>
        <span className="text-xs text-gray-400">Updated {formattedDate}</span>
      </div>
    </Link>
  );
}
