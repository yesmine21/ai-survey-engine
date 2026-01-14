import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { personasApi, servicesApi } from '../api';
import { PersonaAvatar } from '../components/personas';
import type { Persona, Service } from '../types';

export function HomePage() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [personasData, servicesData] = await Promise.all([
          personasApi.getAll(),
          servicesApi.getAll(),
        ]);
        setPersonas(personasData);
        setServices(servicesData);
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const activeServices = services.filter((s) => s.status === 'active').length;
  const draftServices = services.filter((s) => s.status === 'draft').length;
  const recentServices = [...services]
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Munich Service Feedback Tool</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Personas */}
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
            <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">
              {loading ? '-' : personas.length}
            </div>
            <div className="text-sm text-gray-500">Personas</div>
          </div>
        </div>

        {/* Total Services */}
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-indigo-100 flex items-center justify-center">
            <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">
              {loading ? '-' : services.length}
            </div>
            <div className="text-sm text-gray-500">Services</div>
          </div>
        </div>

        {/* Active Services */}
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
            <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">
              {loading ? '-' : activeServices}
            </div>
            <div className="text-sm text-gray-500">Active</div>
          </div>
        </div>

        {/* Draft Services */}
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-yellow-100 flex items-center justify-center">
            <svg className="w-6 h-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">
              {loading ? '-' : draftServices}
            </div>
            <div className="text-sm text-gray-500">Drafts</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          to="/services/new"
          className="card hover:shadow-md transition-shadow flex items-center gap-4 group"
        >
          <div className="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center group-hover:bg-blue-600 transition-colors">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 group-hover:text-blue-600">Create New Service</h3>
            <p className="text-sm text-gray-500">Define a service and collect feedback</p>
          </div>
        </Link>

        <Link
          to="/personas/new"
          className="card hover:shadow-md transition-shadow flex items-center gap-4 group"
        >
          <div className="w-12 h-12 rounded-lg bg-purple-500 flex items-center justify-center group-hover:bg-purple-600 transition-colors">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 group-hover:text-purple-600">Add New Persona</h3>
            <p className="text-sm text-gray-500">Create an AI persona for feedback</p>
          </div>
        </Link>
      </div>

      {/* Recent Services */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent Services</h2>
          <Link to="/services" className="text-sm text-blue-600 hover:underline">
            View all
          </Link>
        </div>

        {loading ? (
          <div className="text-gray-500 text-sm py-4">Loading...</div>
        ) : recentServices.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-400 mb-2">
              <svg className="w-10 h-10 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <p className="text-gray-500 text-sm">No services yet</p>
            <Link to="/services/new" className="text-blue-600 text-sm hover:underline">
              Create your first service
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentServices.map((service) => (
              <Link
                key={service.id}
                to={`/services/${service.id}`}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors -mx-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                    <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{service.name}</p>
                    <p className="text-xs text-gray-500">
                      {service.persona_ids.length} personas
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      service.status === 'active'
                        ? 'bg-green-100 text-green-700'
                        : service.status === 'completed'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {service.status}
                  </span>
                  <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Available Personas */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Available Personas</h2>
          <Link to="/personas" className="text-sm text-blue-600 hover:underline">
            View all
          </Link>
        </div>

        {loading ? (
          <div className="text-gray-500 text-sm py-4">Loading...</div>
        ) : personas.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 text-sm">No personas available</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {personas.slice(0, 6).map((persona) => {
              const displayName = persona.name.includes(' - ') ? persona.name.split(' - ')[0] : persona.name;
              return (
              <Link
                key={persona.id}
                to={`/chat/${persona.id}`}
                className="flex items-center gap-2 px-3 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <PersonaAvatar
                  personaId={persona.id}
                  personaName={displayName}
                  size="sm"
                  ageRange={persona.demographics.age_range || undefined}
                  occupation={persona.demographics.occupation || undefined}
                  techSavviness={persona.technology.tech_savviness || undefined}
                  traits={persona.personality.traits || undefined}
                />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {displayName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {persona.demographics.occupation || 'Persona'}
                  </p>
                </div>
              </Link>
              );
            })}
            {personas.length > 6 && (
              <Link
                to="/personas"
                className="flex items-center px-3 py-2 text-sm text-blue-600 hover:underline"
              >
                +{personas.length - 6} more
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
