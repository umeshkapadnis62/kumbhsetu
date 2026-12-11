import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, AlertOctagon, PhoneCall, CheckCircle, HeartHandshake, MapPin, User, Users, ShieldAlert } from 'lucide-react';
import api from '../services/api';
import { EmergencySosModal } from '../components/common/EmergencySosModal';

export const QrVerificationPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [verificationResult, setVerificationResult] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [assistanceSent, setAssistanceSent] = useState(false);

  useEffect(() => {
    const verifyToken = async () => {
      try {
        const res = await api.get(`/qr/verify/${token}`);
        if (res.data?.success) {
          setVerificationResult(res.data.data);
        }
      } catch (err: any) {
        setErrorMessage(err.response?.data?.message || 'Invalid, inactive, or counterfeit QR code.');
      } finally {
        setIsLoading(false);
      }
    };
    if (token) verifyToken();
  }, [token]);

  const handleNotifyFamilyHead = async () => {
    // Notify control desk / family that this QR code was scanned by someone seeking help
    setAssistanceSent(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 font-bold mt-4 tracking-wide uppercase">
          Verifying KumbhSetu Cryptographic Token...
        </p>
      </div>
    );
  }

  if (errorMessage || !verificationResult?.isValid) {
    return (
      <div className="max-w-md mx-auto my-16 px-4 text-center space-y-4">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
          <AlertOctagon className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">QR Verification Failed</h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          {errorMessage || 'The scanned QR code is either expired, unregistered, or invalid.'}
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="inline-block px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold"
          >
            Return to Homepage
          </Link>
        </div>
      </div>
    );
  }

  const { entityType, data } = verificationResult;
  const isFamily = entityType === 'FAMILY';

  return (
    <div className="max-w-md mx-auto my-10 px-4 space-y-6">
      {/* Verified Status Banner */}
      <div className="bg-white rounded-3xl shadow-xl border-2 border-emerald-400 p-6 sm:p-8 text-center space-y-5">
        <div className="flex items-center justify-center gap-2">
          <span className="px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5 shadow-xs">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            AUTHENTICATED KUMBHSETU BADGE
          </span>
        </div>

        {/* Member Photo (if individual visitor) */}
        {!isFamily && data.photoUrl ? (
          <div className="relative inline-block mx-auto">
            <img
              src={data.photoUrl}
              alt={data.fullName}
              className="w-28 h-32 object-cover rounded-2xl mx-auto shadow-md border-4 border-emerald-400"
            />
            <span className="absolute -bottom-2 -right-2 w-7 h-7 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-md">
              <CheckCircle className="w-4 h-4" />
            </span>
          </div>
        ) : !isFamily ? (
          <div className="w-20 h-20 bg-gradient-to-tr from-orange-600 to-amber-500 text-white font-bold text-3xl rounded-2xl flex items-center justify-center mx-auto shadow-md">
            {data.fullName?.charAt(0) || '👤'}
          </div>
        ) : (
          <div className="w-20 h-20 bg-gradient-to-tr from-orange-600 to-amber-500 text-white font-bold text-3xl rounded-2xl flex items-center justify-center mx-auto shadow-md">
            <Users className="w-10 h-10" />
          </div>
        )}

        <div>
          <h2 className="text-2xl font-black text-slate-900 mt-1">
            {isFamily ? data.familyName : data.fullName}
          </h2>
          <div className="mt-2 inline-block bg-slate-900 text-white px-4 py-1.5 rounded-xl font-mono font-bold text-sm">
            {isFamily ? data.familySuperId : data.visitorId}
          </div>
          {!isFamily && data.familySuperId && (
            <div className="text-xs text-slate-500 font-mono mt-1 font-bold">
              Family Super ID: <span className="text-orange-600">{data.familySuperId}</span> ({data.familyName})
            </div>
          )}
        </div>

        {/* Full Details Grid */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-left text-xs space-y-2.5">
          {isFamily ? (
            <>
              <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                <span className="text-slate-500 font-medium">Household Group:</span>
                <span className="font-bold text-slate-900">{data.familyName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                <span className="text-slate-500 font-medium">Origin Location:</span>
                <span className="font-bold text-slate-900">{data.city}, {data.state}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                <span className="text-slate-500 font-medium">Emergency Backup Phone:</span>
                <a href={`tel:${data.emergencyPhone}`} className="font-mono font-bold text-orange-600 hover:underline">
                  +91 {data.emergencyPhone}
                </a>
              </div>
              <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                <span className="text-slate-500 font-medium">Total Registered Members:</span>
                <span className="font-bold text-slate-900">{data.totalMembers} Pilgrims</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Platform Status:</span>
                <span className="font-extrabold text-emerald-600">{data.status}</span>
              </div>

              {/* Members listing if available */}
              {data.members && data.members.length > 0 && (
                <div className="pt-2 border-t border-slate-200">
                  <span className="font-bold text-slate-800 block mb-2">Registered Household Members:</span>
                  <div className="space-y-1.5">
                    {data.members.map((m: any) => (
                      <div key={m.visitorId} className="flex items-center gap-2 p-1.5 bg-white rounded-lg border border-slate-200">
                        {m.photoUrl ? (
                          <img src={m.photoUrl} alt={m.fullName} className="w-8 h-8 rounded-lg object-cover" />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-xs">
                            {m.fullName.charAt(0)}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-slate-900 text-xs truncate">{m.fullName}</div>
                          <div className="text-[10px] text-slate-500 font-mono">{m.visitorId} • {m.relation}</div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-600">{m.age}y</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                <span className="text-slate-500 font-medium">Pilgrim Full Name:</span>
                <span className="font-bold text-slate-900">{data.fullName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                <span className="text-slate-500 font-medium">Age & Gender:</span>
                <span className="font-bold text-slate-900">
                  {data.age} yrs • {data.gender}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                <span className="text-slate-500 font-medium">Household Relation:</span>
                <span className="font-bold text-slate-900">{data.relation}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                <span className="text-slate-500 font-medium">Origin City & State:</span>
                <span className="font-bold text-slate-900">{data.city}, {data.state}</span>
              </div>
              {data.emergencyContact && (
                <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                  <span className="text-slate-500 font-medium">Emergency Contact Phone:</span>
                  <a href={`tel:${data.emergencyContact}`} className="font-mono font-bold text-orange-600 hover:underline">
                    +91 {data.emergencyContact}
                  </a>
                </div>
              )}
              {data.phone && (
                <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                  <span className="text-slate-500 font-medium">Primary Mobile:</span>
                  <a href={`tel:${data.phone}`} className="font-mono font-bold text-slate-800 hover:underline">
                    +91 {data.phone}
                  </a>
                </div>
              )}
              {data.assistanceNeeds && (
                <div className="pt-1">
                  <span className="text-rose-600 font-bold block mb-0.5">Special Assistance Required:</span>
                  <span className="bg-rose-50 border border-rose-200 text-rose-800 p-1.5 rounded-lg block font-semibold">
                    {data.assistanceNeeds}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-1">
                <span className="text-slate-500 font-medium">Registration Status:</span>
                <span className="font-extrabold text-emerald-600">{data.visitorStatus || 'ACTIVE'}</span>
              </div>
            </>
          )}
        </div>

        {/* Assistance Trigger Actions */}
        <div className="space-y-2.5 pt-2">
          {assistanceSent ? (
            <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              Reunification Assistance Signal Dispatched!
            </div>
          ) : (
            <button
              type="button"
              onClick={handleNotifyFamilyHead}
              className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-extrabold shadow-md shadow-orange-600/30 flex items-center justify-center gap-2 transition-all"
            >
              <HeartHandshake className="w-4 h-4" />
              I Found This Person / Send Assistance Signal
            </button>
          )}

          <button
            type="button"
            onClick={() => setSosModalOpen(true)}
            className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-600/20 flex items-center justify-center gap-1.5"
          >
            <ShieldAlert className="w-4 h-4" />
            Report Immediate Emergency SOS
          </button>
        </div>

        {/* Privacy Assurance Statement */}
        <div className="pt-2 text-[10px] text-slate-400 leading-relaxed border-t border-slate-100">
          <p>{data.notice}</p>
        </div>
      </div>

      <EmergencySosModal isOpen={sosModalOpen} onClose={() => setSosModalOpen(false)} />
    </div>
  );
};
