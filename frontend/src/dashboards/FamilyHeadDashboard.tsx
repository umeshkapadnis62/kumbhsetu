import React, { useEffect, useState } from 'react';
import {
  Users,
  Shield,
  QrCode,
  Plus,
  Download,
  AlertTriangle,
  HeartHandshake,
  UserCheck,
  CheckCircle,
  Clock,
  Phone,
  Trash2,
  FileText,
  AlertOctagon,
  Sparkles,
  Camera,
  Upload,
  X,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Family, FamilyMember, FamilyJoinRequest } from '../types';
import { DigitalIdCardModal } from '../components/common/DigitalIdCardModal';
import { EmergencySosModal } from '../components/common/EmergencySosModal';
import { FamilySafeZoneWidget } from '../components/common/FamilySafeZoneWidget';

export const FamilyHeadDashboard: React.FC = () => {
  const { user } = useAuth();
  const [family, setFamily] = useState<Family | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTab, setActiveTab] = useState<'MEMBERS' | 'REQUESTS' | 'MISSING' | 'EMERGENCIES'>('MEMBERS');

  // Modals
  const [cardModalData, setCardModalData] = useState<any | null>(null);
  const [addMemberModalOpen, setAddMemberModalOpen] = useState(false);
  const [missingReportModalOpen, setMissingReportModalOpen] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);

  // New Member Form State
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberAge, setNewMemberAge] = useState(25);
  const [newMemberGender, setNewMemberGender] = useState<'MALE' | 'FEMALE' | 'OTHER'>('MALE');
  const [newMemberRelation, setNewMemberRelation] = useState<'SPOUSE' | 'CHILD' | 'PARENT' | 'SIBLING' | 'RELATIVE' | 'OTHER'>('CHILD');
  const [newMemberPhone, setNewMemberPhone] = useState('');
  const [newMemberAssistance, setNewMemberAssistance] = useState('');
  const [newMemberPhoto, setNewMemberPhoto] = useState<string | undefined>(undefined);
  const [submittingMember, setSubmittingMember] = useState(false);

  // Compress & attach member photo
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 360;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setNewMemberPhoto(dataUrl);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Missing Person Report Form
  const [missingName, setMissingName] = useState('');
  const [missingAge, setMissingAge] = useState(10);
  const [missingGender, setMissingGender] = useState('MALE');
  const [missingClothing, setMissingClothing] = useState('');
  const [missingPhysical, setMissingPhysical] = useState('');
  const [missingLocation, setMissingLocation] = useState('');
  const [submittingMissing, setSubmittingMissing] = useState(false);

  const fetchFamily = async () => {
    try {
      const res = await api.get('/families/my-family');
      if (res.data?.success && res.data.data) {
        setFamily(res.data.data);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to load family record.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFamily();
  }, []);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;

    setSubmittingMember(true);
    try {
      const res = await api.post('/families/members', {
        fullName: newMemberName,
        age: Number(newMemberAge),
        gender: newMemberGender,
        relation: newMemberRelation,
        phone: newMemberPhone || undefined,
        photoUrl: newMemberPhoto || undefined,
        assistanceNeeds: newMemberAssistance || undefined,
      });

      if (res.data?.success) {
        setAddMemberModalOpen(false);
        setNewMemberName('');
        setNewMemberAssistance('');
        setNewMemberPhoto(undefined);
        await fetchFamily();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add member.');
    } finally {
      setSubmittingMember(false);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!window.confirm('Are you sure you want to remove this family member?')) return;
    try {
      await api.delete(`/families/members/${memberId}`);
      await fetchFamily();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to remove member.');
    }
  };

  const handleReviewJoin = async (requestId: string, action: 'APPROVE' | 'REJECT') => {
    try {
      await api.put(`/families/join-request/${requestId}`, { action });
      await fetchFamily();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to process join request.');
    }
  };

  const handleFileMissing = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingMissing(true);
    try {
      const res = await api.post('/missing-persons/missing', {
        personName: missingName,
        age: Number(missingAge),
        gender: missingGender,
        clothingDescription: missingClothing,
        physicalDescription: missingPhysical,
        lastSeenLocation: missingLocation,
        lastSeenTime: new Date().toISOString(),
        familySuperId: family?.superId,
        contactPhone: family?.primaryPhone,
      });

      if (res.data?.success) {
        alert(`Missing person case ${res.data.data.caseId} lodged. Security forces have been notified.`);
        setMissingReportModalOpen(false);
        setMissingName('');
        setMissingClothing('');
        setMissingLocation('');
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to file report.');
    } finally {
      setSubmittingMissing(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-12 text-slate-400 text-xs">Loading Family Head Portal...</div>;
  }

  if (!family) {
    return (
      <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center space-y-4 max-w-lg mx-auto">
        <Users className="w-12 h-12 text-orange-500 mx-auto" />
        <h3 className="text-xl font-black text-slate-900">No Family Registered Yet</h3>
        <p className="text-xs text-slate-600">
          You are logged in, but have not created a Family Super ID yet. Register your household to protect your
          family members.
        </p>
        <a
          href="/register-family"
          className="inline-block px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-md"
        >
          Register Family Super ID
        </a>
      </div>
    );
  }

  const pendingRequests = family.joinRequests?.filter((r) => r.status === 'PENDING') || [];

  return (
    <div className="space-y-8">
      {/* Super ID Master Hero Card */}
      <div className="bg-gradient-to-br from-slate-900 via-navy-900 to-orange-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-3 z-10">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-orange-500/20 text-orange-300 border border-orange-400/30 rounded-full text-xs font-extrabold uppercase tracking-wider">
              OFFICIAL HOUSEHOLD IDENTIFIER
            </span>
            <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded-full text-[10px] font-bold">
              VERIFIED
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{family.familyName}</h1>
            <div className="text-xs text-slate-400 mt-0.5">
              Family Head: <strong className="text-white">{user?.fullName}</strong> • Origin: {family.city},{' '}
              {family.state}
            </div>
          </div>

          <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/20">
            <div>
              <span className="text-[10px] uppercase font-bold text-orange-300 block">Family Super ID</span>
              <span className="text-xl sm:text-2xl font-black font-mono tracking-wider text-white">
                {family.superId}
              </span>
            </div>
          </div>
        </div>

        {/* QR Code and Quick Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-4 z-10 shrink-0">
          <div className="bg-white p-2.5 rounded-2xl border-2 border-orange-400/50 shadow-md flex flex-col items-center">
            <img src={(family as any).qrDataUrl} alt="Family Super QR" className="w-24 h-24 object-contain" />
            <span className="text-[8px] font-mono font-bold text-slate-600 mt-1">SUPER QR</span>
          </div>

          <div className="flex flex-col gap-2 w-full sm:w-auto">
            <button
              onClick={() =>
                setCardModalData({
                  cardType: 'FAMILY',
                  superId: family.superId,
                  familyName: family.familyName,
                  headName: user?.fullName,
                  totalMembers: family.totalMembers,
                  status: family.status,
                  qrDataUrl: (family as any).qrDataUrl,
                })
              }
              className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              Download Family ID
            </button>
            <button
              onClick={() => setAddMemberModalOpen(true)}
              className="px-4 py-2.5 bg-white/20 hover:bg-white/30 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-white/30 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Family Member
            </button>
            <button
              onClick={() => setMissingReportModalOpen(true)}
              className="px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/30 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Report Member Missing
            </button>
          </div>
        </div>

        {/* Ambient watermark */}
        <div className="absolute right-0 bottom-0 text-9xl text-white/5 pointer-events-none font-serif">🕉</div>
      </div>

      {/* Family Geo-Safe Reunion Landmark & Check-in */}
      <FamilySafeZoneWidget familySuperId={family.superId} isHead={true} />

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('MEMBERS')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
            activeTab === 'MEMBERS'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-200/60'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          Family Members ({family.members?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab('REQUESTS')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
            activeTab === 'REQUESTS'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-200/60'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          Join Requests ({pendingRequests.length})
        </button>
      </div>

      {/* TAB 1: MEMBERS LIST */}
      {activeTab === 'MEMBERS' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {family.members?.map((member) => (
              <div
                key={member.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all space-y-3 relative"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {(member as any).photoUrl ? (
                      <img
                        src={(member as any).photoUrl}
                        alt={member.fullName}
                        className="w-12 h-14 object-cover rounded-xl border border-orange-300 shadow-xs shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-14 bg-orange-100 text-orange-700 font-bold rounded-xl flex items-center justify-center shrink-0 border border-orange-200">
                        {member.fullName.charAt(0)}
                      </div>
                    )}
                    <div>
                      <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wider block">
                        {member.relation}
                      </span>
                      <h4 className="font-extrabold text-sm text-slate-900 leading-tight mt-0.5">
                        {member.fullName}
                      </h4>
                      <span className="text-[11px] font-mono font-bold text-slate-500">{member.visitorId}</span>
                    </div>
                  </div>

                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-bold shrink-0">
                    {member.status}
                  </span>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <div>
                    Age: <strong>{member.age} yrs</strong> • Gender: <strong>{member.gender}</strong>
                  </div>
                  {member.assistanceNeeds && (
                    <div className="text-[10px] text-rose-700 font-bold bg-rose-50 p-1.5 rounded-lg border border-rose-200">
                      Need: {member.assistanceNeeds}
                    </div>
                  )}
                </div>

                {/* Card download button */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const cardRes = await api.get(`/families/cards/visitor/${member.id}`);
                        if (cardRes.data?.success) {
                          setCardModalData(cardRes.data.data);
                        }
                      } catch (err) {
                        alert('Could not fetch badge');
                      }
                    }}
                    className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
                  >
                    <Download className="w-3 h-3" /> Download Badge
                  </button>

                  {member.relation !== 'HEAD' && (
                    <button
                      onClick={() => handleRemoveMember(member.id)}
                      className="text-slate-400 hover:text-red-600 p-1 rounded-lg"
                      title="Remove Member"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: JOIN REQUESTS */}
      {activeTab === 'REQUESTS' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
          <h3 className="font-bold text-sm text-slate-900">
            Pending Relative Join Requests ({pendingRequests.length})
          </h3>

          {pendingRequests.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              No pending join requests. Adult relatives can register with their mobile and enter your Family Super ID: {family.superId}.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{req.applicantName}</h4>
                    <p className="text-slate-600">
                      Phone: <span className="font-mono">{req.applicantPhone}</span> • Age: {req.age} • Claimed Relation: <strong className="text-orange-600">{req.relation}</strong>
                    </p>
                    {req.notes && <p className="text-[11px] text-slate-500 italic mt-0.5">"{req.notes}"</p>}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleReviewJoin(req.id, 'APPROVE')}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold"
                    >
                      Approve & Link
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReviewJoin(req.id, 'REJECT')}
                      className="px-3.5 py-1.5 border border-slate-300 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add Member Modal */}
      {addMemberModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 animate-fadeIn">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">Add Family Member</h3>
              <button
                onClick={() => setAddMemberModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAddMember} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Full Name *</label>
                <input
                  type="text"
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  placeholder="e.g. Priyanshu Sharma"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-0.5">Age *</label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={newMemberAge}
                    onChange={(e) => setNewMemberAge(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-0.5">Gender *</label>
                  <select
                    value={newMemberGender}
                    onChange={(e) => setNewMemberGender(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-0.5">Relation *</label>
                  <select
                    value={newMemberRelation}
                    onChange={(e) => setNewMemberRelation(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  >
                    <option value="SPOUSE">Spouse</option>
                    <option value="CHILD">Child / Dependent</option>
                    <option value="PARENT">Elderly Parent</option>
                    <option value="SIBLING">Sibling</option>
                    <option value="RELATIVE">Relative</option>
                    <option value="OTHER">Other Companion</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-0.5">Mobile Number (Optional)</label>
                  <input
                    type="tel"
                    value={newMemberPhone}
                    onChange={(e) => setNewMemberPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Special Assistance Needs (Optional)</label>
                <input
                  type="text"
                  value={newMemberAssistance}
                  onChange={(e) => setNewMemberAssistance(e.target.value)}
                  placeholder="e.g. Wheelchair, Diabetic, Senior citizen"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                />
              </div>

              {/* Photo Upload / Capture */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3">
                {newMemberPhoto ? (
                  <div className="relative">
                    <img
                      src={newMemberPhoto}
                      alt="New Member"
                      className="w-14 h-16 object-cover rounded-xl border-2 border-emerald-500 shadow-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setNewMemberPhoto(undefined)}
                      className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full p-0.5 text-xs shadow-md"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="w-14 h-16 bg-white border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-slate-400">
                    <Camera className="w-4 h-4 text-slate-400" />
                    <span className="text-[7px] font-bold uppercase mt-1">Photo</span>
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <span className="font-bold text-xs text-slate-800 block">Attach Pilgrim Photo</span>
                  <span className="text-[10px] text-slate-500 block mb-1.5">For digital badge & QR identity.</span>
                  <label className="cursor-pointer px-3 py-1 bg-slate-900 hover:bg-black text-white text-[10px] font-bold rounded-lg inline-flex items-center gap-1.5 shadow-xs">
                    <Camera className="w-3 h-3 text-orange-400" />
                    <span>{newMemberPhoto ? 'Change Photo' : 'Upload / Capture Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="user"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submittingMember}
                  className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold shadow-md"
                >
                  {submittingMember ? 'Creating Visitor ID...' : 'Save & Issue Visitor ID'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Missing Family Member Modal */}
      {missingReportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 animate-fadeIn">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-orange-600" />
                Report Missing Family Member
              </h3>
              <button
                onClick={() => setMissingReportModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleFileMissing} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Missing Person's Name *</label>
                <input
                  type="text"
                  value={missingName}
                  onChange={(e) => setMissingName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-0.5">Age *</label>
                  <input
                    type="number"
                    value={missingAge}
                    onChange={(e) => setMissingAge(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-0.5">Gender *</label>
                  <select
                    value={missingGender}
                    onChange={(e) => setMissingGender(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Clothing Description *</label>
                <input
                  type="text"
                  value={missingClothing}
                  onChange={(e) => setMissingClothing(e.target.value)}
                  placeholder="e.g. Yellow kurta, white pajama, blue sandals"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Physical / Distinguishing Features</label>
                <input
                  type="text"
                  value={missingPhysical}
                  onChange={(e) => setMissingPhysical(e.target.value)}
                  placeholder="e.g. Red wrist thread, scar on forehead, height approx 4ft"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Last Seen Location & Sector *</label>
                <input
                  type="text"
                  value={missingLocation}
                  onChange={(e) => setMissingLocation(e.target.value)}
                  placeholder="e.g. Ram Kund Ghat Sector 2 near Ganga Godavari temple"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  required
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submittingMissing}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-md"
                >
                  {submittingMissing ? 'Alerting Ground Units...' : '🚨 Broadcast Missing Alert to Police & Booths'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Card Preview Modal */}
      {cardModalData && (
        <DigitalIdCardModal
          isOpen={true}
          onClose={() => setCardModalData(null)}
          cardData={cardModalData}
        />
      )}

      {/* Emergency SOS Modal */}
      <EmergencySosModal isOpen={sosModalOpen} onClose={() => setSosModalOpen(false)} />
    </div>
  );
};
