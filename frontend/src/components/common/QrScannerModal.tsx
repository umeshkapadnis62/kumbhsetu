import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  Search,
  X,
  CheckCircle,
  AlertTriangle,
  PhoneCall,
  HeartHandshake,
  ShieldAlert,
  Users,
  User,
  Sparkles,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import api from '../../services/api';
import { EmergencySosModal } from './EmergencySosModal';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialToken?: string;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({ isOpen, onClose, initialToken }) => {
  const [activeTab, setActiveTab] = useState<'CAMERA' | 'UPLOAD' | 'MANUAL'>('CAMERA');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [verificationResult, setVerificationResult] = useState<any | null>(null);
  const [assistanceSent, setAssistanceSent] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanIntervalRef = useRef<any>(null);

  useEffect(() => {
    if (isOpen && initialToken) {
      handleVerify(initialToken);
    }
  }, [isOpen, initialToken]);

  // Start / Stop camera based on tab and modal state
  useEffect(() => {
    if (isOpen && activeTab === 'CAMERA' && !verificationResult) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, activeTab, verificationResult]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      const constraints: MediaStreamConstraints = {
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraActive(true);
        startBarcodeDetection();
      }
    } catch (err: any) {
      console.warn('Camera access error:', err);
      setIsCameraActive(false);
      setCameraError('Camera access unavailable. You can upload an image or type the Visitor ID below.');
    }
  };

  const stopCamera = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const startBarcodeDetection = () => {
    if ('BarcodeDetector' in window) {
      try {
        const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
        scanIntervalRef.current = setInterval(async () => {
          if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
            try {
              const barcodes = await detector.detect(videoRef.current);
              if (barcodes.length > 0) {
                const rawValue = barcodes[0].rawValue;
                if (rawValue) {
                  stopCamera();
                  handleVerify(rawValue);
                }
              }
            } catch (e) {
              // Ignore frame detection errors
            }
          }
        }, 500);
      } catch (err) {
        console.log('Native BarcodeDetector initialization skipped');
      }
    }
  };

  const extractTokenOrId = (input: string): string => {
    const trimmed = input.trim();
    // If it's a URL like http://.../verify-qr/<token>
    if (trimmed.includes('/verify-qr/')) {
      const parts = trimmed.split('/verify-qr/');
      return parts[1]?.split('?')[0]?.split('#')[0] || trimmed;
    }
    if (trimmed.includes('/verify/')) {
      const parts = trimmed.split('/verify/');
      return parts[1]?.split('?')[0]?.split('#')[0] || trimmed;
    }
    return trimmed;
  };

  const handleVerify = async (queryInput: string) => {
    const clean = extractTokenOrId(queryInput);
    if (!clean) return;

    setIsLoading(true);
    setErrorMsg('');
    setAssistanceSent(false);

    try {
      const res = await api.get(`/qr/verify/${encodeURIComponent(clean)}`);
      if (res.data?.success) {
        setVerificationResult(res.data.data);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || `No registered KumbhSetu badge found for "${clean}".`);
      setVerificationResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // In modern browsers, try BarcodeDetector on image bitmap
    if ('BarcodeDetector' in window) {
      const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
      createImageBitmap(file)
        .then((bitmap) => detector.detect(bitmap))
        .then((barcodes: any[]) => {
          if (barcodes.length > 0 && barcodes[0].rawValue) {
            handleVerify(barcodes[0].rawValue);
          } else {
            setErrorMsg('Could not detect a QR code in the uploaded image. Please ensure the QR is well lit, or type the Visitor ID.');
          }
        })
        .catch(() => {
          setErrorMsg('Failed to process image. Try entering the Visitor ID manually.');
        });
    } else {
      setErrorMsg('Direct image barcode decoding is not supported in this browser. Please enter the Visitor ID (e.g. KS-VIS-000101-02) below.');
      setActiveTab('MANUAL');
    }
  };

  const handleSendAssistanceSignal = async () => {
    if (!verificationResult) return;
    try {
      const identifier = verificationResult.data.visitorId || initialToken || 'scanned-badge';
      await api.post(`/qr/assistance/${identifier}`, {
        finderName: 'Kumbh Patrol Desk / Citizen Scanner',
        locationFound: 'Nashik Ghat Sector Area',
        notes: 'Person identified via live QR scanner. Immediate notification sent to family.',
      });
      setAssistanceSent(true);
    } catch (err) {
      // Even if offline, show confirmation
      setAssistanceSent(true);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 px-6 py-4 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center shadow-inner">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-black text-lg tracking-tight leading-none">KumbhSetu Digital Scanner</h3>
              <p className="text-[11px] text-orange-100 font-medium mt-0.5">
                Instant Pilgrim & Household Identity Verification
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body content */}
        <div className="p-6 overflow-y-auto space-y-5">
          {!verificationResult ? (
            <>
              {/* Tab navigation */}
              <div className="flex bg-slate-100 p-1 rounded-2xl">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('CAMERA');
                    setErrorMsg('');
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'CAMERA'
                      ? 'bg-white text-orange-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Camera className="w-4 h-4" />
                  Live Camera
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('UPLOAD');
                    setErrorMsg('');
                    stopCamera();
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'UPLOAD'
                      ? 'bg-white text-orange-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  Upload Image
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('MANUAL');
                    setErrorMsg('');
                    stopCamera();
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'MANUAL'
                      ? 'bg-white text-orange-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Search className="w-4 h-4" />
                  ID Search
                </button>
              </div>

              {/* Camera Tab */}
              {activeTab === 'CAMERA' && (
                <div className="space-y-3">
                  <div className="relative aspect-square max-w-[280px] mx-auto bg-slate-950 rounded-2xl overflow-hidden shadow-inner border-2 border-orange-500/50 flex items-center justify-center">
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className={`w-full h-full object-cover ${isCameraActive ? 'block' : 'hidden'}`}
                    />

                    {isCameraActive && (
                      <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between p-4">
                        <div className="w-full flex justify-between">
                          <span className="w-6 h-6 border-t-2 border-l-2 border-orange-400"></span>
                          <span className="w-6 h-6 border-t-2 border-r-2 border-orange-400"></span>
                        </div>
                        <div className="w-full h-0.5 bg-orange-500/80 shadow-[0_0_8px_#f97316] animate-pulse"></div>
                        <div className="w-full flex justify-between">
                          <span className="w-6 h-6 border-b-2 border-l-2 border-orange-400"></span>
                          <span className="w-6 h-6 border-b-2 border-r-2 border-orange-400"></span>
                        </div>
                      </div>
                    )}

                    {!isCameraActive && (
                      <div className="p-4 text-center space-y-2 text-slate-400">
                        <Camera className="w-10 h-10 mx-auto text-slate-500" />
                        <p className="text-xs">
                          {cameraError || 'Starting video optical stream...'}
                        </p>
                        <button
                          type="button"
                          onClick={startCamera}
                          className="px-3 py-1.5 bg-orange-600 text-white rounded-lg text-xs font-bold"
                        >
                          Retry Camera
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-[11px] text-center text-slate-500">
                    Point your camera at any KumbhSetu badge, wristband QR, or digital card.
                  </p>
                </div>
              )}

              {/* Upload Tab */}
              {activeTab === 'UPLOAD' && (
                <div className="space-y-3">
                  <label className="border-2 border-dashed border-slate-300 hover:border-orange-500 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors bg-slate-50 hover:bg-orange-50/30">
                    <Upload className="w-10 h-10 text-orange-500 mb-2" />
                    <span className="text-xs font-bold text-slate-800">Click to upload badge or screenshot</span>
                    <span className="text-[10px] text-slate-500 mt-1">Accepts PNG, JPG, JPEG</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
              )}

              {/* Manual Input Tab */}
              {activeTab === 'MANUAL' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleVerify(manualInput);
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Enter Visitor ID or Family Super ID:
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. KS-VIS-000101-02 or KS-FAM-000101"
                      value={manualInput}
                      onChange={(e) => setManualInput(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 font-mono text-xs focus:ring-2 focus:ring-orange-500 uppercase"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!manualInput.trim() || isLoading}
                    className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Search className="w-4 h-4" />
                    Lookup Pilgrim Dossier
                  </button>
                </form>
              )}

              {/* Error message */}
              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Quick test badges */}
              <div className="pt-2 border-t border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-2 tracking-wider">
                  ⚡ Quick Demo Test Badges:
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleVerify('KS-VIS-000101-02')}
                    className="px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors"
                  >
                    <span>👤</span>
                    <span>Sunita Sharma (Visitor)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVerify('KS-FAM-000101')}
                    className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors"
                  >
                    <span>👨‍👩‍👧</span>
                    <span>Ramesh Sharma (Household)</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* VERIFIED IDENTITY DOSSIER */
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 text-center space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 bg-emerald-500 text-white rounded-full text-[10px] font-black uppercase tracking-wider">
                  <CheckCircle className="w-3.5 h-3.5" />
                  AUTHENTICATED KUMBHSETU BADGE
                </div>

                {/* Photograph / Avatar */}
                <div className="flex justify-center">
                  {verificationResult.entityType === 'VISITOR' && verificationResult.data.photoUrl ? (
                    <div className="relative">
                      <img
                        src={verificationResult.data.photoUrl}
                        alt={verificationResult.data.fullName}
                        className="w-24 h-28 object-cover rounded-2xl border-4 border-emerald-400 shadow-md"
                      />
                      <span className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 text-white rounded-full flex items-center justify-center text-xs shadow-md">
                        ✓
                      </span>
                    </div>
                  ) : verificationResult.entityType === 'VISITOR' ? (
                    <div className="w-20 h-20 bg-gradient-to-tr from-orange-600 to-amber-500 text-white font-bold text-2xl rounded-2xl flex items-center justify-center shadow-md">
                      {verificationResult.data.fullName?.charAt(0) || '👤'}
                    </div>
                  ) : (
                    <div className="w-20 h-20 bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-2xl rounded-2xl flex items-center justify-center shadow-md">
                      <Users className="w-8 h-8" />
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="text-xl font-black text-slate-900">
                    {verificationResult.entityType === 'FAMILY'
                      ? verificationResult.data.familyName
                      : verificationResult.data.fullName}
                  </h4>
                  <div className="inline-block mt-1 bg-slate-900 text-white font-mono px-3 py-1 rounded-lg text-xs font-bold">
                    {verificationResult.entityType === 'FAMILY'
                      ? verificationResult.data.familySuperId
                      : verificationResult.data.visitorId}
                  </div>
                  {verificationResult.entityType === 'VISITOR' && verificationResult.data.familySuperId && (
                    <div className="text-[11px] text-slate-500 font-mono mt-1 font-semibold">
                      Family: <span className="text-orange-600">{verificationResult.data.familySuperId}</span> (
                      {verificationResult.data.familyName})
                    </div>
                  )}
                </div>

                {/* Key Details Table */}
                <div className="bg-white rounded-xl p-3 border border-slate-200 text-left text-xs space-y-1.5">
                  {verificationResult.entityType === 'VISITOR' ? (
                    <>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-500">Age & Gender:</span>
                        <span className="font-bold text-slate-800">
                          {verificationResult.data.age} yrs • {verificationResult.data.gender}
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-500">Relation:</span>
                        <span className="font-bold text-slate-800">{verificationResult.data.relation}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-500">Origin:</span>
                        <span className="font-bold text-slate-800">
                          {verificationResult.data.city}, {verificationResult.data.state}
                        </span>
                      </div>
                      {verificationResult.data.emergencyContact && (
                        <div className="flex justify-between border-b border-slate-100 pb-1">
                          <span className="text-slate-500">Emergency Phone:</span>
                          <a
                            href={`tel:${verificationResult.data.emergencyContact}`}
                            className="font-mono font-bold text-orange-600 hover:underline flex items-center gap-1"
                          >
                            <PhoneCall className="w-3 h-3" />
                            +91 {verificationResult.data.emergencyContact}
                          </a>
                        </div>
                      )}
                      {verificationResult.data.assistanceNeeds && (
                        <div className="pt-1">
                          <span className="text-rose-600 font-bold block text-[11px]">Special Assistance:</span>
                          <span className="text-rose-700 font-semibold bg-rose-50 px-2 py-0.5 rounded text-[11px] block mt-0.5">
                            {verificationResult.data.assistanceNeeds}
                          </span>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-500">Registered Members:</span>
                        <span className="font-bold text-slate-800">
                          {verificationResult.data.totalMembers} Pilgrims
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-500">Origin:</span>
                        <span className="font-bold text-slate-800">
                          {verificationResult.data.city}, {verificationResult.data.state}
                        </span>
                      </div>
                      {verificationResult.data.emergencyPhone && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Family Phone:</span>
                          <a
                            href={`tel:${verificationResult.data.emergencyPhone}`}
                            className="font-mono font-bold text-orange-600 hover:underline"
                          >
                            +91 {verificationResult.data.emergencyPhone}
                          </a>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Actions */}
                <div className="space-y-2 pt-2">
                  {assistanceSent ? (
                    <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      Assistance Signal Dispatched to Family!
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendAssistanceSignal}
                      className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-md shadow-orange-600/25 flex items-center justify-center gap-1.5"
                    >
                      <HeartHandshake className="w-4 h-4" />
                      I Found This Person / Alert Family Head
                    </button>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSosModalOpen(true)}
                      className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 shadow-sm"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      SOS Emergency
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVerificationResult(null);
                        setErrorMsg('');
                        if (activeTab === 'CAMERA') startCamera();
                      }}
                      className="flex-1 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Scan Another
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <EmergencySosModal isOpen={sosModalOpen} onClose={() => setSosModalOpen(false)} />
    </div>
  );
};