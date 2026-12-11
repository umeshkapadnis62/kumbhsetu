import React, { useRef } from 'react';
import { Download, Printer, Shield, CheckCircle, X, Users, AlertCircle } from 'lucide-react';
import html2canvas from 'html2canvas';

interface DigitalIdCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  cardData: {
    cardType: 'FAMILY' | 'VISITOR';
    superId?: string;
    familySuperId?: string;
    visitorId?: string;
    familyName?: string;
    fullName?: string;
    headName?: string;
    age?: number;
    gender?: string;
    relation?: string;
    totalMembers?: number;
    status: string;
    qrDataUrl: string;
    photoUrl?: string | null;
    token?: string;
    qrToken?: string;
    assistanceNeeds?: string | null;
    emergencyContact?: string | null;
    primaryPhone?: string;
  };
}

export const DigitalIdCardModal: React.FC<DigitalIdCardModalProps> = ({ isOpen, onClose, cardData }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const isFamily = cardData.cardType === 'FAMILY';

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPng = async () => {
    if (!cardRef.current) return;
    try {
      const canvas = await html2canvas(cardRef.current, {
        scale: 3,
        backgroundColor: '#FFFFFF',
      });
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${isFamily ? cardData.superId : cardData.visitorId}-KumbhSetu-Card.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to download card', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
        {/* Modal Top Bar */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-orange-400" />
            <h3 className="font-bold text-sm tracking-wide">
              {isFamily ? 'Family Super ID Card' : 'Individual Visitor ID Card'}
            </h3>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white p-1 text-xl font-bold">
            &times;
          </button>
        </div>

        {/* Card Canvas Container */}
        <div className="p-6 bg-slate-100 flex flex-col items-center">
          <div
            ref={cardRef}
            className="w-full bg-gradient-to-br from-white via-orange-50/40 to-amber-50/50 rounded-2xl p-5 shadow-xl border-2 border-orange-400/50 relative overflow-hidden text-slate-900"
          >
            {/* Watermark Emblem */}
            <div className="absolute -right-6 -bottom-6 w-36 h-36 bg-orange-500/5 rounded-full pointer-events-none flex items-center justify-center text-7xl font-serif text-orange-900/10">
              🕉
            </div>

            {/* Card Header */}
            <div className="flex items-center justify-between border-b border-orange-200/80 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 bg-gradient-to-tr from-orange-600 to-amber-500 text-white font-black text-xl rounded-xl flex items-center justify-center shadow-md shadow-orange-500/30">
                  🕉
                </div>
                <div>
                  <h4 className="font-black text-base tracking-tight text-slate-900 leading-none">
                    Kumbh<span className="text-orange-600">Setu</span>
                  </h4>
                  <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">
                    Nashik–Trimbakeshwar Kumbh Mela
                  </span>
                </div>
              </div>

              <span className="px-2.5 py-0.5 bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-full text-[10px] font-extrabold flex items-center gap-1">
                <CheckCircle className="w-3 h-3 text-emerald-600" />
                VERIFIED
              </span>
            </div>

            {/* ID Badge Pill */}
            <div className="bg-slate-900 text-white rounded-xl p-3 flex items-center justify-between mb-4 shadow-sm">
              <div>
                <div className="text-[10px] text-orange-300 font-bold uppercase tracking-wider">
                  {isFamily ? 'FAMILY SUPER ID' : 'INDIVIDUAL VISITOR ID'}
                </div>
                <div className="text-lg font-black font-mono tracking-wider text-white">
                  {isFamily ? cardData.superId : cardData.visitorId}
                </div>
              </div>
              {!isFamily && (
                <div className="text-right">
                  <div className="text-[9px] text-slate-400 font-medium">Linked Family</div>
                  <div className="text-xs font-mono font-bold text-orange-300">{cardData.familySuperId}</div>
                </div>
              )}
            </div>

            {/* Card Details & Photo & QR Section */}
            <div className="flex items-center gap-3">
              {/* Member Photo if present */}
              {!isFamily && (
                <div className="shrink-0">
                  {cardData.photoUrl ? (
                    <img
                      src={cardData.photoUrl}
                      alt={cardData.fullName}
                      className="w-16 h-20 object-cover rounded-xl border-2 border-orange-400 shadow-sm"
                    />
                  ) : (
                    <div className="w-16 h-20 bg-orange-100 border border-orange-300 rounded-xl flex flex-col items-center justify-center text-orange-700 font-bold">
                      <span className="text-xl">{cardData.fullName?.charAt(0) || '👤'}</span>
                      <span className="text-[7px] text-slate-500 uppercase mt-1">NO PHOTO</span>
                    </div>
                  )}
                </div>
              )}

              {/* Details Column */}
              <div className="flex-1 space-y-1 text-xs min-w-0">
                {isFamily ? (
                  <>
                    <div>
                      <div className="text-[9px] text-slate-500 font-semibold uppercase">Family Name</div>
                      <div className="font-bold text-slate-900 text-sm truncate">{cardData.familyName}</div>
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-500 font-semibold uppercase">Family Head</div>
                      <div className="font-medium text-slate-800 truncate">{cardData.headName}</div>
                    </div>
                    <div className="pt-0.5">
                      <span className="inline-flex items-center gap-1 font-semibold text-orange-700 bg-orange-100 px-2 py-0.5 rounded-lg text-[10px]">
                        <Users className="w-3 h-3" /> {cardData.totalMembers} Members
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <div className="text-[9px] text-slate-500 font-semibold uppercase">Pilgrim Name</div>
                      <div className="font-bold text-slate-900 text-sm leading-tight truncate">{cardData.fullName}</div>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-700">
                      <span>Age: <strong>{cardData.age}y</strong></span>
                      <span>•</span>
                      <span>Gender: <strong>{cardData.gender}</strong></span>
                    </div>
                    <div className="text-[10px] text-slate-600 truncate">
                      Relation: <strong className="text-slate-800">{cardData.relation}</strong>
                    </div>
                    {cardData.assistanceNeeds && (
                      <div className="pt-0.5">
                        <span className="inline-block px-1.5 py-0.5 bg-rose-100 text-rose-800 rounded font-bold text-[9px] truncate max-w-full">
                          Need: {cardData.assistanceNeeds}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* QR Code */}
              <div className="shrink-0 bg-white p-1.5 rounded-xl border border-orange-200 shadow-sm flex flex-col items-center">
                <img
                  src={cardData.qrDataUrl}
                  alt="KumbhSetu Secure QR"
                  className="w-20 h-20 object-contain"
                />
                <span className="text-[7px] font-mono font-bold text-slate-400 mt-0.5">SCAN ME</span>
              </div>
            </div>

            {/* Disclaimer Footer on Card */}
            <div className="mt-3 pt-2 border-t border-orange-200/80 text-[8px] text-slate-500 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <AlertCircle className="w-2.5 h-2.5 text-orange-600" />
                Event registration identifier. Not a government ID.
              </span>
              <span className="font-mono text-[8px] font-semibold text-slate-600">kumbhsetu.org</span>
            </div>
          </div>

          {/* Quick QR Test & Mobile Wi-Fi Notice */}
          <div className="mt-4 w-full bg-white p-3 rounded-2xl border border-slate-200 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-700">📱 Mobile Camera Scan:</span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-mono font-bold">
                Wi-Fi: 172.29.99.144
              </span>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              When scanning with your mobile phone camera, make sure your phone is on the same Wi-Fi. Or click below to test the exact verification screen:
            </p>
            <div className="flex gap-2">
              <a
                href={`/verify-qr/${cardData.qrToken || cardData.token || (cardData.qrDataUrl.includes('/verify-qr/') ? cardData.qrDataUrl.split('/verify-qr/')[1] : '')}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-1.5 bg-slate-900 hover:bg-black text-white text-[11px] font-bold rounded-lg text-center shadow-xs transition-all"
              >
                🔍 Open Verification Page (Test) &rarr;
              </a>
            </div>
          </div>
        </div>

        {/* Modal Action Buttons */}
        <div className="p-4 bg-white border-t border-slate-200 flex gap-3">
          <button
            type="button"
            onClick={handlePrint}
            className="flex-1 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            Print Card
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="flex-1 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-md shadow-orange-600/30 transition-all"
          >
            <Download className="w-4 h-4" />
            Download Badge (PNG)
          </button>
        </div>
      </div>
    </div>
  );
};
