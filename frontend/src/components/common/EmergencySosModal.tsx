import React, { useState } from 'react';
import { AlertOctagon, PhoneCall, ShieldAlert, CheckCircle, Navigation, MapPin } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

interface EmergencySosModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  { id: 'MEDICAL', label: 'Medical Emergency', icon: '🚑', desc: 'Heart attack, unconsciousness, severe injury' },
  { id: 'MISSING_CHILD', label: 'Missing Child', icon: '👦', desc: 'Child lost or separated in the crowd' },
  { id: 'CROWD', label: 'Crowd Surge / Crush', icon: '⚠️', desc: 'Dangerous stampede condition or barricade breach' },
  { id: 'POLICE', label: 'Police Assistance', icon: '👮', desc: 'Theft, assault, harassment, or violent disturbance' },
  { id: 'MISSING_FAMILY', label: 'Missing Family Member', icon: '👨‍👩‍👧', desc: 'Senior citizen or adult companion missing' },
  { id: 'SECURITY', label: 'Security Emergency', icon: '🛡️', desc: 'Suspicious unattended baggage, weapon, or fire' },
  { id: 'OTHER', label: 'Other Urgent Distress', icon: '🚨', desc: 'Any other situation needing rapid help' },
];

export const EmergencySosModal: React.FC<EmergencySosModalProps> = ({ isOpen, onClose }) => {
  const { isAuthenticated, user } = useAuth();
  const [step, setStep] = useState<'SELECT' | 'CONFIRM' | 'SUCCESS'>('SELECT');
  const [category, setCategory] = useState<string>('MEDICAL');
  const [details, setDetails] = useState<string>('');
  const [locationName, setLocationName] = useState<string>('');
  const [coords, setCoords] = useState<{ latitude?: number; longitude?: number }>({});
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [resultCaseId, setResultCaseId] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  if (!isOpen) return null;

  const handleCaptureLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        setErrorMsg('Location access was denied. You can still describe your location manually.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleProceedToConfirm = () => {
    setErrorMsg('');
    setStep('CONFIRM');
  };

  const handleSubmitSos = async () => {
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const res = await api.post('/emergencies/sos', {
        category,
        details,
        locationName: locationName || 'Ground sector (coordinates provided)',
        latitude: coords.latitude,
        longitude: coords.longitude,
      });

      if (res.data?.success) {
        setResultCaseId(res.data.data.emergency.caseId);
        setStep('SUCCESS');
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit SOS. Please call emergency services directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setStep('SELECT');
    setDetails('');
    setLocationName('');
    setCoords({});
    setErrorMsg('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-red-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-md">
              <AlertOctagon className="w-7 h-7 text-white animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-xl tracking-tight">KumbhSetu Emergency SOS</h3>
              <p className="text-xs text-red-100 font-medium">Instant Field Response & Family Broadcast</p>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className="text-white/80 hover:text-white p-1 rounded-lg text-2xl font-bold leading-none"
          >
            &times;
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {!isAuthenticated && step !== 'SUCCESS' && (
            <div className="mb-4 p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs">
              <strong>Notice:</strong> You are not logged in. Please{' '}
              <a href="/login" className="underline font-bold">
                login with mobile number
              </a>{' '}
              so responders can call you directly, or dial National Helpline 112 below.
            </div>
          )}

          {step === 'SELECT' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600 font-medium">
                Select your emergency nature to dispatch appropriate response teams (Medical, Security, or Search):
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all ${
                      category === c.id
                        ? 'border-red-600 bg-red-50/80 ring-2 ring-red-500/20 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                    }`}
                  >
                    <span className="text-2xl shrink-0">{c.icon}</span>
                    <div>
                      <div className="font-bold text-xs text-slate-900">{c.label}</div>
                      <div className="text-[10px] text-slate-500 line-clamp-1">{c.desc}</div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Location */}
              <div className="space-y-1.5 pt-2">
                <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                  <span>Your Current Location or Nearest Landmark</span>
                  <button
                    type="button"
                    onClick={handleCaptureLocation}
                    disabled={isLocating}
                    className="text-[11px] text-orange-600 hover:text-orange-700 flex items-center gap-1 font-semibold"
                  >
                    <Navigation className="w-3 h-3" />
                    {isLocating ? 'Detecting GPS...' : coords.latitude ? 'GPS Captured ✓' : 'Detect GPS'}
                  </button>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    placeholder="e.g. Ram Kund Ghat Steps, Sector 2, Tapovan Gate 4"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Details */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Specific Urgency Details (Optional)</label>
                <textarea
                  rows={2}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Describe person's condition, clothing, or immediate danger..."
                  className="w-full p-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none resize-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleProceedToConfirm}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-red-600/30 transition-all flex items-center justify-center gap-2"
                >
                  <ShieldAlert className="w-4 h-4" />
                  Continue to Confirm SOS
                </button>
              </div>
            </div>
          )}

          {step === 'CONFIRM' && (
            <div className="space-y-4 text-center">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto animate-pulse">
                <AlertOctagon className="w-9 h-9" />
              </div>

              <div>
                <h4 className="font-extrabold text-slate-900 text-lg">Confirm Emergency Broadcast?</h4>
                <p className="text-xs text-slate-600 mt-1">
                  You are reporting a <strong className="text-red-600 uppercase">{category.replace('_', ' ')}</strong>.
                  This immediately alerts on-ground security officers, control rooms, and your registered family members.
                </p>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-left text-xs space-y-1">
                <div>
                  <span className="text-slate-500 font-medium">Location:</span>{' '}
                  <span className="font-semibold text-slate-800">{locationName || 'Approximate sector'}</span>
                </div>
                {coords.latitude && (
                  <div>
                    <span className="text-slate-500 font-medium">GPS:</span>{' '}
                    <span className="font-mono text-[11px] text-slate-700">
                      {coords.latitude.toFixed(5)}, {coords.longitude?.toFixed(5)}
                    </span>
                  </div>
                )}
                {details && (
                  <div>
                    <span className="text-slate-500 font-medium">Details:</span>{' '}
                    <span className="text-slate-800">{details}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('SELECT')}
                  className="flex-1 py-2.5 border border-slate-300 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmitSos}
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-extrabold shadow-md shadow-red-600/30 flex items-center justify-center gap-1.5"
                >
                  {isSubmitting ? 'Transmitting SOS...' : '🚨 YES, SEND SOS NOW'}
                </button>
              </div>
            </div>
          )}

          {step === 'SUCCESS' && (
            <div className="space-y-4 text-center">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-10 h-10" />
              </div>

              <div>
                <h4 className="font-extrabold text-slate-900 text-lg">SOS Dispatched Successfully!</h4>
                <div className="mt-2 inline-block px-3 py-1 bg-red-100 text-red-700 rounded-full font-mono font-bold text-xs">
                  Case ID: {resultCaseId}
                </div>
                <p className="text-xs text-slate-600 mt-2">
                  Emergency coordinators, closest field security patrols, and medical response points have received your
                  distress signal. Keep your phone line reachable.
                </p>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-left text-xs text-amber-900">
                <strong>Emergency Helpline Direct Access:</strong>
                <div className="mt-1 flex items-center justify-between text-xs">
                  <span>Police Helpline: <strong>112</strong></span>
                  <span>Ambulance: <strong>108</strong></span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all"
              >
                Close & Return to Dashboard
              </button>
            </div>
          )}

          {/* Official Safety Warning */}
          <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <PhoneCall className="w-3.5 h-3.5 text-red-600" />
              Emergency Dial: <strong>112 / 108</strong>
            </span>
            <span>Nashik-Trimbakeshwar Command</span>
          </div>
        </div>
      </div>
    </div>
  );
};
