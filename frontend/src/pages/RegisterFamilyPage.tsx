import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Plus,
  Trash2,
  ShieldCheck,
  CheckCircle2,
  QrCode,
  ArrowRight,
  Download,
  Sparkles,
  AlertCircle,
  Camera,
  Upload,
  X,
  Lock,
  Phone,
  BellRing,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { DigitalIdCardModal } from '../components/common/DigitalIdCardModal';

interface MemberInput {
  fullName: string;
  age: number;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  relation: 'HEAD' | 'SPOUSE' | 'CHILD' | 'PARENT' | 'SIBLING' | 'RELATIVE' | 'OTHER';
  phone?: string;
  photoUrl?: string;
  assistanceNeeds?: string;
}

export const RegisterFamilyPage: React.FC = () => {
  const { user, isAuthenticated, loginWithTokens } = useAuth();
  const navigate = useNavigate();

  // Form State
  const [familyName, setFamilyName] = useState('');
  const [primaryPhone, setPrimaryPhone] = useState(user?.phone ? user.phone.replace(/^91/, '') : '');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Nashik');
  const [state, setState] = useState('Maharashtra');
  const [pincode, setPincode] = useState('422003');

  // Guest Account Credentials
  const [authMethod, setAuthMethod] = useState<'PASSWORD' | 'OTP'>('PASSWORD');
  const [guestPassword, setGuestPassword] = useState('');
  const [guestOtpSent, setGuestOtpSent] = useState(false);
  const [guestOtp, setGuestOtp] = useState('');
  const [guestOtpDevNotice, setGuestOtpDevNotice] = useState<string | null>(null);

  // Members list
  const [members, setMembers] = useState<MemberInput[]>([
    {
      fullName: user?.fullName || '',
      age: 45,
      gender: 'MALE',
      relation: 'HEAD',
      phone: user?.phone ? user.phone.replace(/^91/, '') : '',
      photoUrl: undefined,
      assistanceNeeds: '',
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [registeredFamily, setRegisteredFamily] = useState<any | null>(null);
  const [qrModalData, setQrModalData] = useState<any | null>(null);

  // Compress & attach member photo
  const handlePhotoUpload = (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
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
        handleUpdateMember(idx, 'photoUrl', dataUrl);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Add Member
  const handleAddMember = () => {
    setMembers([
      ...members,
      {
        fullName: '',
        age: 18,
        gender: 'FEMALE',
        relation: 'SPOUSE',
        phone: '',
        photoUrl: undefined,
        assistanceNeeds: '',
      },
    ]);
  };

  // Remove Member
  const handleRemoveMember = (idx: number) => {
    if (idx === 0) return; // Cannot remove Head
    setMembers(members.filter((_, i) => i !== idx));
  };

  // Update Member
  const handleUpdateMember = (idx: number, field: keyof MemberInput, val: any) => {
    const updated = [...members];
    updated[idx] = { ...updated[idx], [field]: val };
    setMembers(updated);
  };

  // Optional: Send OTP if guest chose OTP method
  const handleSendGuestOtp = async () => {
    if (!primaryPhone || primaryPhone.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit primary mobile number for the Family Head.');
      return;
    }
    setIsLoading(true);
    setErrorMsg('');
    setGuestOtpDevNotice(null);

    try {
      const res = await api.post('/auth/otp/request', {
        phone: primaryPhone,
        purpose: 'REGISTRATION',
      });
      if (res.data?.success) {
        setGuestOtpSent(true);
        const code = res.data.data.debugOtp || '123456';
        setGuestOtpDevNotice(`🔔 KumbhSetu Instant Free OTP: [ ${code} ]`);
      }
    } catch (err: any) {
      if (!err.response && (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error'))) {
        setErrorMsg('Cannot reach KumbhSetu Backend at http://localhost:5000. Please ensure the backend is running!');
      } else {
        setErrorMsg(err.response?.data?.message || 'Failed to dispatch mobile OTP.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Submit Family Registration
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Form validations
    if (!familyName.trim()) {
      setErrorMsg('Please specify a Family Name (e.g. "Sharma Family").');
      return;
    }
    if (!primaryPhone || primaryPhone.length !== 10) {
      setErrorMsg('Please provide a valid 10-digit primary mobile number.');
      return;
    }
    if (!emergencyPhone || emergencyPhone.length !== 10) {
      setErrorMsg('Please provide a separate 10-digit emergency backup contact number.');
      return;
    }
    if (members.some((m) => !m.fullName.trim())) {
      setErrorMsg('Please provide full names for all family members.');
      return;
    }

    setIsLoading(true);

    try {
      // If guest not authenticated, register directly with password (or OTP if chosen)
      if (!isAuthenticated) {
        if (authMethod === 'PASSWORD') {
          if (!guestPassword || guestPassword.length < 6) {
            setErrorMsg('Please enter a password of at least 6 characters for your Family Head account.');
            setIsLoading(false);
            return;
          }

          try {
            const regRes = await api.post('/auth/register', {
              phone: primaryPhone,
              password: guestPassword,
              fullName: members[0].fullName || familyName,
              role: 'FAMILY_HEAD',
            });
            if (regRes.data?.success) {
              const { user: newUser, tokens } = regRes.data.data;
              loginWithTokens(newUser, tokens.accessToken, tokens.refreshToken);
            }
          } catch (regErr: any) {
            // If already registered with this phone, auto-login with this password
            if (regErr.response?.status === 409) {
              const loginRes = await api.post('/auth/login', {
                phone: primaryPhone,
                password: guestPassword,
              });
              if (loginRes.data?.success) {
                const { user: existingUser, tokens } = loginRes.data.data;
                loginWithTokens(existingUser, tokens.accessToken, tokens.refreshToken);
              }
            } else {
              throw regErr;
            }
          }
        } else {
          // OTP flow
          if (!guestOtp || guestOtp.length !== 6) {
            setErrorMsg('Please enter the 6-digit OTP code.');
            setIsLoading(false);
            return;
          }

          const verifyRes = await api.post('/auth/otp/verify', {
            phone: primaryPhone,
            otp: guestOtp,
            purpose: 'REGISTRATION',
            fullName: members[0].fullName || familyName,
            role: 'FAMILY_HEAD',
          });

          if (verifyRes.data?.success) {
            const { user: newUser, tokens } = verifyRes.data.data;
            loginWithTokens(newUser, tokens.accessToken, tokens.refreshToken);
          }
        }
      }

      // Submit family creation
      const payload = {
        familyName,
        primaryPhone,
        emergencyPhone,
        address,
        city,
        state,
        pincode,
        initialMembers: members.map((m) => ({
          ...m,
          age: Number(m.age),
        })),
      };

      const res = await api.post('/families/register', payload);

      if (res.data?.success) {
        setRegisteredFamily({
          ...res.data.data.family,
          qrDataUrl: res.data.data.qrDataUrl,
        });

        // Trigger celebratory confetti
        try {
          confetti({
            particleCount: 120,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#ea580c', '#f97316', '#fbbf24', '#0f172a'],
          });
        } catch (e) {}
      }
    } catch (err: any) {
      if (!err.response && (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error'))) {
        setErrorMsg('Cannot reach KumbhSetu Backend at http://localhost:5000. Please ensure the backend is running!');
      } else {
        setErrorMsg(err.response?.data?.message || 'Failed to complete family registration.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="text-center space-y-2 mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-orange-100 text-orange-900 rounded-full text-xs font-bold uppercase tracking-wider">
          <Users className="w-3.5 h-3.5" />
          KumbhSetu Digital Safety
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
          Register Your Family Super ID
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
          One central Super ID protects your entire household during the Nashik–Trimbakeshwar Kumbh Mela. Instant
          individual QR badges for children and seniors.
        </p>
      </div>

      {/* Success State Screen */}
      {registeredFamily ? (
        <div className="bg-white rounded-3xl shadow-2xl border-2 border-orange-400 p-8 sm:p-12 text-center space-y-6 animate-fadeIn">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-12 h-12" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-orange-600 uppercase tracking-widest">
              Registration Consecrated & Verified
            </span>
            <h2 className="text-3xl font-black text-slate-900">
              Welcome, {registeredFamily.familyName}!
            </h2>
            <div className="inline-block bg-slate-900 text-white px-5 py-2.5 rounded-2xl shadow-md">
              <span className="text-[10px] uppercase font-bold text-orange-300 block">Family Super ID</span>
              <span className="text-2xl sm:text-3xl font-black font-mono tracking-wider">
                {registeredFamily.superId}
              </span>
            </div>
          </div>

          {/* QR Code and Member Cards */}
          <div className="max-w-md mx-auto p-4 bg-orange-50/60 rounded-2xl border border-orange-200 flex items-center justify-center gap-4">
            <img
              src={registeredFamily.qrDataUrl}
              alt="Family Super QR"
              className="w-28 h-28 bg-white p-2 rounded-xl shadow-sm border border-orange-200"
            />
            <div className="text-left space-y-1">
              <h4 className="font-extrabold text-xs text-slate-900">Official Household QR</h4>
              <p className="text-[11px] text-slate-600">
                Ground officers can scan this secure code to assist any of your {registeredFamily.totalMembers} registered
                members.
              </p>
              <button
                type="button"
                onClick={() =>
                  setQrModalData({
                    cardType: 'FAMILY',
                    superId: registeredFamily.superId,
                    familyName: registeredFamily.familyName,
                    headName: members[0]?.fullName,
                    totalMembers: registeredFamily.totalMembers,
                    status: 'ACTIVE',
                    qrDataUrl: registeredFamily.qrDataUrl,
                  })
                }
                className="mt-1 inline-flex items-center gap-1 font-bold text-xs text-orange-700 hover:text-orange-800 underline"
              >
                <Download className="w-3.5 h-3.5" /> View Printable ID Card
              </button>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard/family-head')}
              className="w-full sm:w-auto px-8 py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-orange-600/30 transition-all flex items-center justify-center gap-2"
            >
              Go to Family Head Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setQrModalData({
                  cardType: 'FAMILY',
                  superId: registeredFamily.superId,
                  familyName: registeredFamily.familyName,
                  headName: members[0]?.fullName,
                  totalMembers: registeredFamily.totalMembers,
                  status: 'ACTIVE',
                  qrDataUrl: registeredFamily.qrDataUrl,
                })
              }
              className="w-full sm:w-auto px-6 py-3.5 border-2 border-slate-300 hover:border-orange-500 font-bold text-sm text-slate-800 rounded-xl transition-all"
            >
              Download Family ID Badge
            </button>
          </div>
        </div>
      ) : (
        /* Form Card */
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl border border-slate-200 p-6 sm:p-10 space-y-8">
          {errorMsg && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-xs font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Household Profile */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <span className="w-6 h-6 rounded-full bg-orange-600 text-white font-bold text-xs flex items-center justify-center">
                1
              </span>
              <h3 className="font-extrabold text-base text-slate-900">Household & Contact Information</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Family / Household Name *
                </label>
                <input
                  type="text"
                  value={familyName}
                  onChange={(e) => setFamilyName(e.target.value)}
                  placeholder="e.g. Sharma Family (Indore) or Patil Pariwar"
                  className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Family Head Mobile Number (Primary OTP) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-500">+91</span>
                  <input
                    type="tel"
                    value={primaryPhone}
                    onChange={(e) => setPrimaryPhone(e.target.value.replace(/[^0-9]/g, ''))}
                    maxLength={10}
                    placeholder="9876543210"
                    disabled={isAuthenticated || guestOtpSent}
                    className="w-full pl-11 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none font-mono disabled:bg-slate-50"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Emergency Backup Phone Number *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-500">+91</span>
                  <input
                    type="tel"
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value.replace(/[^0-9]/g, ''))}
                    maxLength={10}
                    placeholder="9811223399 (Spouse / Relative)"
                    className="w-full pl-11 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none font-mono"
                    required
                  />
                </div>
              </div>

              {/* Guest Authentication / Password Setup */}
              {!isAuthenticated && (
                <div className="sm:col-span-2 p-4 bg-orange-50/70 border border-orange-200 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-xs text-orange-950">Family Head Account Security</h4>
                      <p className="text-[11px] text-orange-800">
                        Set a secure password so you can log in to your Family Dashboard anytime without OTP.
                      </p>
                    </div>
                    <div className="flex bg-white rounded-lg p-0.5 border border-orange-200 text-[10px] font-bold">
                      <button
                        type="button"
                        onClick={() => setAuthMethod('PASSWORD')}
                        className={`px-2.5 py-1 rounded-md transition-all ${
                          authMethod === 'PASSWORD' ? 'bg-orange-600 text-white' : 'text-slate-600'
                        }`}
                      >
                        Set Password
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuthMethod('OTP')}
                        className={`px-2.5 py-1 rounded-md transition-all ${
                          authMethod === 'OTP' ? 'bg-orange-600 text-white' : 'text-slate-600'
                        }`}
                      >
                        Use Mobile OTP
                      </button>
                    </div>
                  </div>

                  {authMethod === 'PASSWORD' ? (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Create Account Password (min 6 characters) *
                      </label>
                      <div className="relative max-w-sm">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="password"
                          value={guestPassword}
                          onChange={(e) => setGuestPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-9 pr-3 py-2 text-xs border border-orange-300 rounded-xl bg-white font-mono"
                          required={!isAuthenticated && authMethod === 'PASSWORD'}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {!guestOtpSent ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSendGuestOtp()}
                            disabled={isLoading}
                            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-orange-600/30 transition-all"
                          >
                            {isLoading ? (
                              'Generating OTP...'
                            ) : (
                              <>
                                <Phone className="w-3.5 h-3.5" /> Send Instant Verification OTP
                              </>
                            )}
                          </button>
                          <span className="text-[11px] text-slate-500">
                            (100% Free OTP system • Any Indian number)
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {guestOtpDevNotice && (
                            <div
                              onClick={() => {
                                const match = guestOtpDevNotice.match(/\[\s*(\d{6})\s*\]/);
                                if (match && match[1]) {
                                  setGuestOtp(match[1]);
                                }
                              }}
                              className="p-3 bg-amber-50 border-2 border-amber-400 text-amber-950 rounded-2xl text-xs font-mono font-bold cursor-pointer hover:bg-amber-100 transition-all flex items-center justify-between shadow-xs max-w-sm"
                              title="Click to auto-fill OTP"
                            >
                              <span className="flex items-center gap-1.5">
                                <BellRing className="w-4 h-4 text-amber-600" />
                                {guestOtpDevNotice}
                              </span>
                              <span className="text-[10px] bg-amber-300 text-amber-950 px-2 py-0.5 rounded-lg font-sans font-black uppercase">
                                1-Click Fill
                              </span>
                            </div>
                          )}

                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={guestOtp}
                              onChange={(e) => setGuestOtp(e.target.value.replace(/[^0-9]/g, ''))}
                              maxLength={6}
                              placeholder="123456"
                              className="w-40 px-3 py-2 text-xs border border-orange-300 rounded-xl font-mono text-center tracking-widest bg-white text-base"
                            />
                            <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> OTP Generated
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setGuestOtpSent(false);
                                setGuestOtp('');
                                setGuestOtpDevNotice(null);
                              }}
                              className="text-xs text-slate-500 hover:underline ml-2"
                            >
                              Change Number
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Home City *</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Pune, Indore, Varanasi"
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">State *</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="e.g. Maharashtra, Madhya Pradesh"
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl"
                  required
                />
              </div>
            </div>
          </div>

          {/* Section 2: Family Members List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-orange-600 text-white font-bold text-xs flex items-center justify-center">
                  2
                </span>
                <h3 className="font-extrabold text-base text-slate-900">Family Members ({members.length})</h3>
              </div>
              <button
                type="button"
                onClick={handleAddMember}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-100 hover:bg-orange-200 text-orange-800 rounded-xl text-xs font-bold transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Add Another Member
              </button>
            </div>

            <div className="space-y-3">
              {members.map((member, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 relative space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-700 uppercase tracking-wide">
                      {idx === 0 ? '👑 Family Head (You)' : `Member #${idx + 1}`}
                    </span>
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(idx)}
                        className="text-slate-400 hover:text-red-600 p-1 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Full Name *</label>
                      <input
                        type="text"
                        value={member.fullName}
                        onChange={(e) => handleUpdateMember(idx, 'fullName', e.target.value)}
                        placeholder="Full Legal Name"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Age *</label>
                      <input
                        type="number"
                        min={0}
                        max={120}
                        value={member.age}
                        onChange={(e) => handleUpdateMember(idx, 'age', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Gender *</label>
                      <select
                        value={member.gender}
                        onChange={(e) => handleUpdateMember(idx, 'gender', e.target.value as any)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
                      >
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Relation to Head *</label>
                      <select
                        value={member.relation}
                        disabled={idx === 0}
                        onChange={(e) => handleUpdateMember(idx, 'relation', e.target.value as any)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white disabled:bg-slate-100"
                      >
                        <option value="HEAD">Head</option>
                        <option value="SPOUSE">Spouse</option>
                        <option value="CHILD">Child / Dependent</option>
                        <option value="PARENT">Elderly Parent</option>
                        <option value="SIBLING">Sibling</option>
                        <option value="RELATIVE">Relative</option>
                        <option value="OTHER">Other Companion</option>
                      </select>
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                        Special Assistance Needs (Optional)
                      </label>
                      <input
                        type="text"
                        value={member.assistanceNeeds || ''}
                        onChange={(e) => handleUpdateMember(idx, 'assistanceNeeds', e.target.value)}
                        placeholder="e.g. Wheelchair, Diabetic, Senior citizen crowd support"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
                      />
                    </div>

                    {/* Member Photo Upload / Capture */}
                    <div className="sm:col-span-4 p-3 bg-white rounded-xl border border-slate-200 flex flex-wrap items-center gap-3">
                      {member.photoUrl ? (
                        <div className="relative">
                          <img
                            src={member.photoUrl}
                            alt={member.fullName || 'Member Photo'}
                            className="w-14 h-16 object-cover rounded-xl border-2 border-emerald-500 shadow-sm"
                          />
                          <button
                            type="button"
                            onClick={() => handleUpdateMember(idx, 'photoUrl', undefined)}
                            className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full p-0.5 text-xs shadow-md"
                            title="Remove Photo"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="w-14 h-16 bg-slate-100 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-slate-400">
                          <Camera className="w-4 h-4 text-slate-400" />
                          <span className="text-[7px] font-bold uppercase mt-1">Photo</span>
                        </div>
                      )}

                      <div className="flex-1 min-w-[200px]">
                        <div className="font-bold text-xs text-slate-800">
                          {member.photoUrl ? 'Photograph Attached' : 'Attach Pilgrim Photo (Camera / Upload)'}
                        </div>
                        <div className="text-[10px] text-slate-500 mb-1.5">
                          Appears on the digital badge and when scanning their QR code.
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="cursor-pointer px-3 py-1 bg-slate-900 hover:bg-black text-white text-[10px] font-bold rounded-lg inline-flex items-center gap-1.5 transition-all shadow-xs">
                            <Camera className="w-3 h-3 text-orange-400" />
                            <span>{member.photoUrl ? 'Change Photo' : 'Upload / Capture Photo'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              capture="user"
                              onChange={(e) => handlePhotoUpload(idx, e)}
                              className="hidden"
                            />
                          </label>
                          {member.photoUrl && (
                            <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Attached
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-slate-200">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white rounded-2xl font-extrabold text-sm sm:text-base shadow-xl shadow-orange-600/30 transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? (
                'Consecrating Registration & Generating QR Badges...'
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  Submit Registration & Receive Family Super ID
                </>
              )}
            </button>
            <p className="text-[11px] text-slate-500 text-center mt-2">
              By submitting, you agree to KumbhSetu's Privacy Safeguards. Personal information is encrypted under Indian DPDP Act standards.
            </p>
          </div>
        </form>
      )}

      {/* Modal Card Preview */}
      {qrModalData && (
        <DigitalIdCardModal
          isOpen={true}
          onClose={() => setQrModalData(null)}
          cardData={qrModalData}
        />
      )}
    </div>
  );
};
