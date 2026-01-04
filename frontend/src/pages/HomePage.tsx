import { Link } from 'react-router-dom';

export function HomePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome</h1>
        <p className="text-gray-600 mt-1">Munich Service Feedback Tool</p>
      </div>

      <div className="card">
        <p className="text-gray-600 mb-6">
          Get instant feedback on city services from AI personas representing diverse Munich citizens.
          Select personas, describe your service, and receive valuable insights before development begins.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link to="/personas" className="btn btn-primary">
            View Personas
          </Link>
          <Link to="/services" className="btn btn-secondary">
            View Services
          </Link>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="text-3xl font-bold text-blue-600">5</div>
          <div className="text-sm text-gray-500 mt-1">AI Personas</div>
        </div>
        <div className="card">
          <div className="text-3xl font-bold text-green-600">0</div>
          <div className="text-sm text-gray-500 mt-1">Services</div>
        </div>
        <div className="card">
          <div className="text-3xl font-bold text-purple-600">0</div>
          <div className="text-sm text-gray-500 mt-1">Feedback Sessions</div>
        </div>
      </div>
    </div>
  );
}
