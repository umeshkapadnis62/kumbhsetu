import React, { useEffect, useState } from 'react';
import {
  Shield,
  AlertOctagon,
  Search,
  CheckCircle,
  MapPin,
  Clock,
  Navigation,
  FileText,
  Phone,
  MessageSquare,
  AlertTriangle,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export const OfficerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [emergencies, setEmergencies] = useState<any[]>([]);
  const [missingCases, setMissingCases] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCase, setSelectedCase] = useState<any | null>(null);
  const [fieldNote, setFieldNote] = useState('');
  const [caseStatus, setCaseStatus] = useState('');

  const fetchFieldData = async () => {
    setIsLoading(true);
    try {
      const [emRes, missRes] = await Promise.all([
        api.get('/emergencies'),
        api.get('/missing-persons/missing'),
      ]);

      if (emRes.data?.success) setEmergencies(emRes.data.data);
      if (missRes.data?.success) setMissingCases(missRes.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFieldData();
  }, []);

  const handleUpdateFieldStatus = async () => {
    if (!selectedCase) return;
    try {
      if (selectedCase.type === 'EMERGENCY') {
        await api.put(`/emergencies/${selectedCase.id}/status`, {
          status: caseStatus,
          resolutionNotes: fieldNote,
        });
      } else {
        await api.put(`/missing-persons/${selectedCase.id}/status`, {
          status: caseStatus,
          resolutionNotes: fieldNote,
        });
      }

      alert('Field update submitted.');
      setSelectedCase(null);
      setFieldNote('');
      await fetchFieldData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit update.');
    }
  };

  if (isLoading) {
    return <div className="text-center py-12 text-slate-400 text-xs">Loading Patrol Console...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Officer Mobile Patrol Header */}
      <div className="bg-slate-900 text-white p-5 sm:p-6 rounded-3xl border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-orange-600 text-white font-bold flex items-center justify-center text-xl shadow-lg shadow-orange-600/30">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-orange-400 uppercase tracking-widest block">
              ON-GROUND SECURITY PATROL
            </span>
            <h1 className="text-lg font-black">{user?.fullName}</h1>
            <div className="text-xs text-slate-400 font-mono">
              Badge: {user?.badgeNumber || 'POL-OFF-104'} • Duty Status: Active
            </div>
          </div>
        </div>

        <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-400/30 rounded-full text-xs font-bold shrink-0">
          ● Field Connected
        </span>
      </div>

      {/* Urgent Field Callout: Emergency SOS Assigned */}
      <div className="space-y-3">
        <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
          <AlertOctagon className="w-4 h-4 text-red-600 animate-pulse" />
          Priority Emergency Calls ({emergencies.length})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {emergencies.map((em) => (
            <div
              key={em.id}
              className="bg-white p-4 rounded-2xl border border-red-200 shadow-sm space-y-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-red-700">{em.caseId}</span>
                <span className="px-2 py-0.5 bg-red-100 text-red-800 rounded-full text-[10px] font-extrabold uppercase">
                  {em.status}
                </span>
              </div>

              <div>
                <h4 className="font-bold text-sm text-slate-900">{em.category}</h4>
                <p className="text-slate-600 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {em.locationName}
                </p>
                {em.details && <p className="text-[11px] text-slate-500 italic mt-1">"{em.details}"</p>}
              </div>

              {em.latitude && (
                <div className="flex items-center gap-2 pt-1">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${em.latitude},${em.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold"
                  >
                    <Navigation className="w-3 h-3 text-orange-400" /> Navigate to GPS
                  </a>
                  {em.user?.phone && (
                    <a
                      href={`tel:${em.user.phone}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-700"
                    >
                      <Phone className="w-3 h-3" /> Call Citizen
                    </a>
                  )}
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCase({ ...em, type: 'EMERGENCY' });
                    setCaseStatus(em.status);
                  }}
                  className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs"
                >
                  Update Field Status
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Missing Persons Active Search Tasks */}
      <div className="space-y-3 pt-4">
        <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
          <Search className="w-4 h-4 text-orange-600" />
          Active Missing Person Search Requests ({missingCases.length})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {missingCases.map((m) => (
            <div
              key={m.id}
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-orange-600">{m.caseId}</span>
                <span className="px-2 py-0.5 bg-slate-100 text-slate-800 rounded-full text-[10px] font-bold">
                  {m.status}
                </span>
              </div>

              <div className="font-bold text-sm text-slate-900">
                {m.personName} (Age: {m.age}, {m.gender})
              </div>
              <div className="text-slate-600">
                <strong>Clothing:</strong> {m.clothingDescription}
              </div>
              <div className="text-slate-600">
                <strong>Features:</strong> {m.physicalDescription}
              </div>
              <div className="text-slate-600">
                <strong>Last seen:</strong> {m.lastSeenLocation}
              </div>

              {m.aiMatchScore && (
                <div className="p-2 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900 font-bold text-[11px]">
                  ✨ High Potential Match Found at Help Booth
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCase({ ...m, type: 'MISSING' });
                    setCaseStatus(m.status);
                  }}
                  className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold text-xs"
                >
                  Log Investigation Note
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Field Status Update Modal */}
      {selectedCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs text-xs">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 animate-fadeIn">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">
                Patrol Status: {selectedCase.caseId}
              </h3>
              <button
                onClick={() => setSelectedCase(null)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-0.5">Select Duty Action Status</label>
              <select
                value={caseStatus}
                onChange={(e) => setCaseStatus(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold"
              >
                <option value="RESPONDING">RESPONDING (En-route)</option>
                <option value="SEARCHING">SEARCHING (Ground patrol active)</option>
                <option value="POTENTIAL_MATCH">POTENTIAL_MATCH (Verifying person)</option>
                <option value="REUNITED">REUNITED (Family verified & united)</option>
                <option value="RESOLVED">RESOLVED (Assistance completed)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-0.5">Patrol Investigation Notes</label>
              <textarea
                rows={3}
                value={fieldNote}
                onChange={(e) => setFieldNote(e.target.value)}
                placeholder="Log person physical condition, verification details, or medical referral..."
                className="w-full p-2.5 border border-slate-300 rounded-xl resize-none"
              />
            </div>

            <button
              type="button"
              onClick={handleUpdateFieldStatus}
              className="w-full py-3 bg-slate-900 hover:bg-black text-white rounded-xl font-bold"
            >
              Submit Patrol Update to Command
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
