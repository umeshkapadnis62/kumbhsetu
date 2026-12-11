import React, { useEffect, useState } from 'react';
import {
  User,
  ShieldAlert,
  AlertTriangle,
  QrCode,
  Download,
  PhoneCall,
  Search,
  Package,
  Compass,
  FileText,
  Clock,
  CheckCircle,
  HelpCircle,
  Plus,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { EmergencySosModal } from '../components/common/EmergencySosModal';
import { DigitalIdCardModal } from '../components/common/DigitalIdCardModal';
import { FamilySafeZoneWidget } from '../components/common/FamilySafeZoneWidget';

export const VisitorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [activeEmergencies, setActiveEmergencies] = useState<any[]>([]);
  const [myComplaints, setMyComplaints] = useState<any[]>([]);
  const [myMissingReports, setMyMissingReports] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [cardModalData, setCardModalData] = useState<any | null>(null);
  const [complaintModalOpen, setComplaintModalOpen] = useState(false);
  const [lostModalOpen, setLostModalOpen] = useState(false);

  // Complaint Form State
  const [complaintTitle, setComplaintTitle] = useState('');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [complaintCategory, setComplaintCategory] = useState('SANITATION');
  const [complaintLocation, setComplaintLocation] = useState('');
  const [submittingComplaint, setSubmittingComplaint] = useState(false);

  // Lost Item Form State
  const [lostName, setLostName] = useState('');
  const [lostCategory, setLostCategory] = useState<'MOBILE' | 'WALLET' | 'BAG' | 'DOCUMENTS' | 'JEWELLERY' | 'OTHER'>('MOBILE');
  const [lostDesc, setLostDesc] = useState('');
  const [lostLocation, setLostLocation] = useState('');
  const [submittingLost, setSubmittingLost] = useState(false);

  const fetchData = async () => {
    try {
      const [userRes, emRes, compRes, missRes] = await Promise.all([
        api.get('/auth/me'),
        api.get('/emergencies'),
        api.get('/complaints'),
        api.get('/missing-persons/missing?mineOnly=true'),
      ]);

      if (userRes.data?.success) setProfile(userRes.data.data);
      if (emRes.data?.success) setActiveEmergencies(emRes.data.data);
      if (compRes.data?.success) setMyComplaints(compRes.data.data);
      if (missRes.data?.success) setMyMissingReports(missRes.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintTitle.trim() || !complaintDesc.trim()) return;

    setSubmittingComplaint(true);
    try {
      const res = await api.post('/complaints', {
        title: complaintTitle,
        description: complaintDesc,
        category: complaintCategory,
        location: complaintLocation,
      });

      if (res.data?.success) {
        alert(`Grievance logged under ${res.data.data.complaintId}. Classified as ${res.data.data.priority} priority.`);
        setComplaintModalOpen(false);
        setComplaintTitle('');
        setComplaintDesc('');
        await fetchData();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit grievance.');
    } finally {
      setSubmittingComplaint(false);
    }
  };

  const handleCreateLostItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lostName.trim() || !lostDesc.trim()) return;

    setSubmittingLost(true);
    try {
      const res = await api.post('/lost-found/lost', {
        itemName: lostName,
        category: lostCategory,
        description: lostDesc,
        locationLost: lostLocation || 'Ghat area',
        dateLost: new Date().toISOString(),
      });

      if (res.data?.success) {
        alert(`Lost item ${res.data.data.itemId} filed. Central Custody Desks will cross-reference found items.`);
        setLostModalOpen(false);
        setLostName('');
        setLostDesc('');
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit lost item.');
    } finally {
      setSubmittingLost(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-12 text-slate-400 text-xs">Loading Visitor Portal...</div>;
  }

  const linkedMember = profile?.familyMemberProfiles?.[0];
  const linkedFamily = linkedMember?.family || profile?.familyHeadOf;

  return (
    <div className="space-y-8">
      {/* Individual Digital Badge Hero Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-navy-950 to-orange-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-3 z-10">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-orange-500/20 text-orange-300 border border-orange-400/30 rounded-full text-xs font-extrabold uppercase tracking-wider">
              INDIVIDUAL PILGRIM IDENTITY
            </span>
            <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded-full text-[10px] font-bold">
              VERIFIED
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{user?.fullName}</h1>
            <div className="text-xs text-slate-400 font-mono mt-0.5">{user?.phone}</div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/20">
              <span className="text-[10px] uppercase font-bold text-orange-300 block">Visitor ID</span>
              <span className="text-lg sm:text-xl font-black font-mono tracking-wider text-white">
                {linkedMember?.visitorId || 'KS-VIS-REGISTERED'}
              </span>
            </div>

            {linkedFamily && (
              <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/20">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Linked Family Super ID</span>
                <span className="text-base sm:text-lg font-bold font-mono text-orange-400">
                  {linkedFamily.superId} ({linkedFamily.familyName})
                </span>
              </div>
            )}
          </div>
        </div>

        {/* QR Badge & Download */}
        <div className="flex flex-col items-center gap-3 z-10 shrink-0">
          <button
            type="button"
            onClick={async () => {
              if (linkedMember) {
                const cardRes = await api.get(`/families/cards/visitor/${linkedMember.id}`);
                if (cardRes.data?.success) setCardModalData(cardRes.data.data);
              } else {
                alert('No individual visitor profile linked.');
              }
            }}
            className="px-5 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-orange-600/30 transition-all transform hover:scale-105"
          >
            <Download className="w-4 h-4" />
            Download Digital Visitor Badge
          </button>
        </div>

        <div className="absolute right-0 bottom-0 text-9xl text-white/5 pointer-events-none font-serif">🕉</div>
      </div>

      {/* Quick Action Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <button
          onClick={() => setSosModalOpen(true)}
          className="p-4 rounded-2xl bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-600/20 text-left transition-all transform hover:-translate-y-0.5"
        >
          <ShieldAlert className="w-6 h-6 mb-2 animate-pulse" />
          <div className="font-extrabold text-sm">Send SOS</div>
          <div className="text-[10px] text-red-100">Direct distress beacon</div>
        </button>

        <button
          onClick={() => setComplaintModalOpen(true)}
          className="p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 shadow-xs text-left transition-all transform hover:-translate-y-0.5"
        >
          <AlertTriangle className="w-6 h-6 text-orange-600 mb-2" />
          <div className="font-extrabold text-sm text-slate-900">File Grievance</div>
          <div className="text-[10px] text-slate-500">Sanitation, theft, safety</div>
        </button>

        <button
          onClick={() => setLostModalOpen(true)}
          className="p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 shadow-xs text-left transition-all transform hover:-translate-y-0.5"
        >
          <Package className="w-6 h-6 text-purple-600 mb-2" />
          <div className="font-extrabold text-sm text-slate-900">Report Lost Item</div>
          <div className="text-[10px] text-slate-500">Phone, wallet, bag</div>
        </button>

        <a
          href="/map"
          className="p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 shadow-xs text-left transition-all transform hover:-translate-y-0.5"
        >
          <Compass className="w-6 h-6 text-blue-600 mb-2" />
          <div className="font-extrabold text-sm text-slate-900">Find Help Desk</div>
          <div className="text-[10px] text-slate-500">Ram Kund & Kushavarta</div>
        </a>
      </div>

      {/* Family Safe Zone Reunion Landmark & Check-in */}
      {linkedFamily && (
        <FamilySafeZoneWidget familySuperId={linkedFamily.superId} isHead={false} />
      )}

      {/* Two Column Active Tracking */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Emergencies / SOS */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-600" />
              My Emergency SOS Alerts ({activeEmergencies.length})
            </h3>
          </div>

          {activeEmergencies.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              No active distress calls logged. Everything is safe.
            </div>
          ) : (
            <div className="space-y-3">
              {activeEmergencies.map((em) => (
                <div
                  key={em.id}
                  className="p-3.5 rounded-2xl border border-red-200 bg-red-50/50 space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-red-700">{em.caseId}</span>
                    <span className="px-2 py-0.5 bg-red-600 text-white rounded-full text-[10px] font-extrabold uppercase">
                      {em.status}
                    </span>
                  </div>
                  <div className="font-bold text-slate-900">{em.category}</div>
                  <div className="text-slate-600 text-[11px]">{em.locationName}</div>
                  {em.resolutionNotes && (
                    <div className="text-[11px] text-emerald-800 font-semibold bg-emerald-50 p-1.5 rounded-lg border border-emerald-200 mt-1">
                      Notes: {em.resolutionNotes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Filed Grievances & Complaints */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-orange-600" />
              My Grievance Reports ({myComplaints.length})
            </h3>
            <button
              onClick={() => setComplaintModalOpen(true)}
              className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> File New
            </button>
          </div>

          {myComplaints.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">No grievances filed.</div>
          ) : (
            <div className="space-y-3">
              {myComplaints.map((c) => (
                <div
                  key={c.id}
                  className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-slate-600">{c.complaintId}</span>
                    <span className="px-2 py-0.5 bg-slate-800 text-white rounded-full text-[10px] font-bold uppercase">
                      {c.status}
                    </span>
                  </div>
                  <div className="font-bold text-slate-900">{c.title}</div>
                  <div className="text-slate-500 text-[11px] line-clamp-1">{c.description}</div>
                  {c.resolutionNotes && (
                    <div className="text-[11px] text-emerald-800 font-semibold bg-emerald-50 p-1.5 rounded-lg border border-emerald-200 mt-1">
                      Officer Resolution: {c.resolutionNotes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Complaint Modal */}
      {complaintModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 animate-fadeIn">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">File Grievance / Incident Report</h3>
              <button
                onClick={() => setComplaintModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateComplaint} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Brief Title *</label>
                <input
                  type="text"
                  value={complaintTitle}
                  onChange={(e) => setComplaintTitle(e.target.value)}
                  placeholder="e.g. Water overflow near Tapovan gate 2"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Category *</label>
                <select
                  value={complaintCategory}
                  onChange={(e) => setComplaintCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                >
                  <option value="SANITATION">Sanitation & Cleanliness</option>
                  <option value="THEFT">Theft / Snatched Item</option>
                  <option value="SUSPICIOUS_ACTIVITY">Suspicious Unattended Bag / Activity</option>
                  <option value="HARASSMENT">Harassment / Misbehavior</option>
                  <option value="CROWD_MANAGEMENT">Crowd Surge / Barricade Issue</option>
                  <option value="INFRASTRUCTURE">Broken Infrastructure / Electricity</option>
                  <option value="TRANSPORT">Bus / Auto Transport Issue</option>
                  <option value="OTHER">Other Issue</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Exact Location / Sector *</label>
                <input
                  type="text"
                  value={complaintLocation}
                  onChange={(e) => setComplaintLocation(e.target.value)}
                  placeholder="e.g. Ram Kund Ghat platform 3"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Detailed Description *</label>
                <textarea
                  rows={3}
                  value={complaintDesc}
                  onChange={(e) => setComplaintDesc(e.target.value)}
                  placeholder="Describe what occurred, any damages, or immediate danger..."
                  className="w-full p-2.5 border border-slate-300 rounded-xl resize-none"
                  required
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submittingComplaint}
                  className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold shadow-md"
                >
                  {submittingComplaint ? 'Analyzing with AI & Filing...' : 'Submit Grievance'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lost Item Modal */}
      {lostModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 animate-fadeIn">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">Report Lost Belonging</h3>
              <button
                onClick={() => setLostModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateLostItem} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Item Name *</label>
                <input
                  type="text"
                  value={lostName}
                  onChange={(e) => setLostName(e.target.value)}
                  placeholder="e.g. Black Samsung Galaxy Phone with Red Cover"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Category *</label>
                <select
                  value={lostCategory}
                  onChange={(e) => setLostCategory(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                >
                  <option value="MOBILE">Mobile Phone</option>
                  <option value="WALLET">Wallet / Purse</option>
                  <option value="BAG">Bag / Backpack</option>
                  <option value="DOCUMENTS">Aadhaar / ID Documents</option>
                  <option value="JEWELLERY">Jewellery / Watch</option>
                  <option value="OTHER">Other Belonging</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Location Where Lost *</label>
                <input
                  type="text"
                  value={lostLocation}
                  onChange={(e) => setLostLocation(e.target.value)}
                  placeholder="e.g. Near shoe locker at Kushavarta Kund"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Description & Identifiers *</label>
                <textarea
                  rows={3}
                  value={lostDesc}
                  onChange={(e) => setLostDesc(e.target.value)}
                  placeholder="Describe wallpaper, cards inside, scratches, or serial identifiers..."
                  className="w-full p-2.5 border border-slate-300 rounded-xl resize-none"
                  required
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submittingLost}
                  className="w-full py-3 bg-slate-900 hover:bg-black text-white rounded-xl font-bold shadow-md"
                >
                  {submittingLost ? 'Filing Report...' : 'File Lost Item Report'}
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

      <EmergencySosModal isOpen={sosModalOpen} onClose={() => setSosModalOpen(false)} />
    </div>
  );
};
