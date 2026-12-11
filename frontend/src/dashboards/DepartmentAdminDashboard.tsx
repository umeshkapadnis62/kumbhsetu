import React, { useEffect, useState } from 'react';
import {
  Building,
  Shield,
  AlertOctagon,
  Search,
  CheckCircle,
  Clock,
  UserCheck,
  FileText,
  Filter,
  Check,
  X,
  MessageSquare,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export const DepartmentAdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [department, setDepartment] = useState<any | null>(null);
  const [deptCode, setDeptCode] = useState<string>('EMERGENCY');

  // Queues
  const [emergencies, setEmergencies] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [missingCases, setMissingCases] = useState<any[]>([]);
  const [foundCases, setFoundCases] = useState<any[]>([]);
  const [officers, setOfficers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Resolution modal / note state
  const [selectedCase, setSelectedCase] = useState<any | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [assignedOfficerId, setAssignedOfficerId] = useState('');

  const fetchDepartmentData = async (targetDept: string) => {
    setIsLoading(true);
    try {
      const [emRes, compRes, missRes, foundRes, userRes] = await Promise.all([
        api.get('/emergencies'),
        api.get('/complaints'),
        api.get('/missing-persons/missing'),
        api.get('/missing-persons/found'),
        api.get('/admin/users?role=SECURITY_OFFICER'),
      ]);

      if (emRes.data?.success) setEmergencies(emRes.data.data);
      if (compRes.data?.success) setComplaints(compRes.data.data);
      if (missRes.data?.success) setMissingCases(missRes.data.data);
      if (foundRes.data?.success) setFoundCases(foundRes.data.data);
      if (userRes.data?.success) setOfficers(userRes.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.department?.name) {
      setDeptCode(user.department.name);
      fetchDepartmentData(user.department.name);
    } else {
      fetchDepartmentData(deptCode);
    }
  }, [user]);

  const handleUpdateCase = async () => {
    if (!selectedCase) return;
    try {
      if (selectedCase.type === 'EMERGENCY') {
        await api.put(`/emergencies/${selectedCase.id}/status`, {
          status: newStatus,
          resolutionNotes: resolutionNote,
          assignedToUserId: assignedOfficerId || undefined,
        });
      } else if (selectedCase.type === 'COMPLAINT') {
        await api.put(`/complaints/${selectedCase.id}/status`, {
          status: newStatus,
          resolutionNotes: resolutionNote,
          assignedToUserId: assignedOfficerId || undefined,
        });
      } else if (selectedCase.type === 'MISSING') {
        await api.put(`/missing-persons/${selectedCase.id}/status`, {
          status: newStatus,
          resolutionNotes: resolutionNote,
          assignedToUserId: assignedOfficerId || undefined,
        });
      }

      alert('Case status updated successfully.');
      setSelectedCase(null);
      setResolutionNote('');
      await fetchDepartmentData(deptCode);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update case.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-orange-600 tracking-wider">
            Sector Department Operations
          </span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {user?.department?.displayName || `${deptCode} Department Dispatch`}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Operating Authority: <strong>{user?.fullName}</strong> ({user?.phone})
          </p>
        </div>

        {/* Super admin department switcher */}
        {user?.role === 'SUPER_ADMIN' && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Switch Dept:</span>
            <select
              value={deptCode}
              onChange={(e) => {
                setDeptCode(e.target.value);
                fetchDepartmentData(e.target.value);
              }}
              className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs font-bold bg-slate-50"
            >
              <option value="EMERGENCY">Emergency Response</option>
              <option value="SECURITY">Police & Security</option>
              <option value="COMPLAINT">Grievance & Sanitation</option>
              <option value="REGISTRATION">Registration</option>
            </select>
          </div>
        )}
      </div>

      {/* EMERGENCY DEPARTMENT VIEW */}
      {(deptCode === 'EMERGENCY' || deptCode === 'MEDICAL') && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs overflow-x-auto">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-red-600 animate-pulse" />
              Active Distress Signals & SOS Dispatch ({emergencies.length})
            </h3>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                <th className="py-2.5 px-3">Case ID</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Location & Caller</th>
                <th className="py-2.5 px-3">Assigned Officer</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {emergencies.map((em) => (
                <tr key={em.id} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-3 font-mono font-bold text-red-600">{em.caseId}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{em.category}</td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-slate-800">{em.locationName || 'Sector Landmark'}</div>
                    <div className="text-[10px] text-slate-500">
                      Caller: {em.user?.fullName} ({em.user?.phone})
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-medium text-slate-700">
                    {em.assignedOfficer?.fullName || <span className="text-amber-600 font-bold">Unassigned</span>}
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        em.status === 'PENDING'
                          ? 'bg-red-100 text-red-800'
                          : em.status === 'RESPONDING'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {em.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      onClick={() => {
                        setSelectedCase({ ...em, type: 'EMERGENCY' });
                        setNewStatus(em.status);
                        setAssignedOfficerId(em.assignedToUserId || '');
                      }}
                      className="px-3 py-1 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-black"
                    >
                      Dispatch / Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* SECURITY DEPARTMENT VIEW (Missing Persons & Incident Reports) */}
      {deptCode === 'SECURITY' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs overflow-x-auto">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <Search className="w-4 h-4 text-orange-600" />
              Missing Person Active Cases & AI Matches ({missingCases.length})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {missingCases.map((m) => (
                <div key={m.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-orange-600">{m.caseId}</span>
                    <span className="px-2 py-0.5 bg-slate-800 text-white rounded-full text-[10px] font-bold">
                      {m.status}
                    </span>
                  </div>

                  <div className="font-extrabold text-sm text-slate-900">
                    {m.personName} (Age {m.age}, {m.gender})
                  </div>
                  <div className="text-slate-600">
                    <strong>Clothing:</strong> {m.clothingDescription}
                  </div>
                  <div className="text-slate-600">
                    <strong>Last seen:</strong> {m.lastSeenLocation}
                  </div>

                  {m.aiMatchScore && (
                    <div className="p-2 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900 font-bold text-[11px]">
                      ✨ AI Match: {m.aiMatchScore}% similarity with Found Person report!
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-200 flex justify-end">
                    <button
                      onClick={() => {
                        setSelectedCase({ ...m, type: 'MISSING' });
                        setNewStatus(m.status);
                        setAssignedOfficerId(m.assignedToUserId || '');
                      }}
                      className="px-3 py-1 bg-orange-600 text-white rounded-lg text-xs font-bold"
                    >
                      Verify / Assign Officer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* COMPLAINT DEPARTMENT VIEW */}
      {deptCode === 'COMPLAINT' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs overflow-x-auto">
          <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-orange-600" />
            Citizen Grievances & Civic Upkeep ({complaints.length})
          </h3>

          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                <th className="py-2.5 px-3">Complaint ID</th>
                <th className="py-2.5 px-3">Title & Details</th>
                <th className="py-2.5 px-3">Category / Priority</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {complaints.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{c.complaintId}</td>
                  <td className="py-2.5 px-3">
                    <div className="font-bold text-slate-900">{c.title}</div>
                    <div className="text-slate-500 text-[11px] line-clamp-1">{c.description}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="font-semibold text-slate-700">{c.category}</span>
                    <span className="ml-2 px-1.5 py-0.5 rounded bg-orange-100 text-orange-800 text-[10px] font-bold">
                      {c.priority}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-bold">{c.status}</td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      onClick={() => {
                        setSelectedCase({ ...c, type: 'COMPLAINT' });
                        setNewStatus(c.status);
                      }}
                      className="px-3 py-1 bg-slate-900 text-white rounded-lg text-xs font-bold"
                    >
                      Resolve
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Case Resolution / Assignment Modal */}
      {selectedCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">
                Update Case {selectedCase.caseId || selectedCase.complaintId}
              </h3>
              <button
                onClick={() => setSelectedCase(null)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-0.5">Assign On-Ground Officer</label>
              <select
                value={assignedOfficerId}
                onChange={(e) => setAssignedOfficerId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl font-semibold"
              >
                <option value="">-- Select Field Patrol Officer --</option>
                {officers.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.fullName} ({o.badgeNumber || 'Officer'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-0.5">Update Operational Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold text-slate-900"
              >
                <option value="ASSIGNED">ASSIGNED</option>
                <option value="RESPONDING">RESPONDING</option>
                <option value="SEARCHING">SEARCHING</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="POTENTIAL_MATCH">POTENTIAL_MATCH</option>
                <option value="REUNITED">REUNITED</option>
                <option value="RESOLVED">RESOLVED</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-0.5">Officer Investigation / Action Notes</label>
              <textarea
                rows={3}
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                placeholder="Details of action taken, coordinates verified, or family notified..."
                className="w-full p-2.5 border border-slate-300 rounded-xl resize-none"
              />
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleUpdateCase}
                className="w-full py-3 bg-slate-900 hover:bg-black text-white rounded-xl font-bold"
              >
                Save & Broadcast Updates
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
