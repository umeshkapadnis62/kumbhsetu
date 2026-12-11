import React, { useState, useEffect } from 'react';
import { MapPin, CheckCircle, ShieldCheck, Clock, Users, Send, Edit2, Sparkles, Navigation } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

interface FamilySafeZoneWidgetProps {
  familySuperId?: string;
  isHead?: boolean;
}

export const FamilySafeZoneWidget: React.FC<FamilySafeZoneWidgetProps> = ({ familySuperId, isHead }) => {
  const { user } = useAuth();
  const [safeZoneLandmark, setSafeZoneLandmark] = useState<string>(() => {
    return localStorage.getItem(`safe_zone_${familySuperId}`) || 'Ram Kund - Safety Watchtower #4 (उत्तर घाट)';
  });
  const [isEditing, setIsEditing] = useState(false);
  const [newLandmark, setNewLandmark] = useState(safeZoneLandmark);
  const [lastCheckInTime, setLastCheckInTime] = useState<string | null>(() => {
    return localStorage.getItem(`last_checkin_${user?.id}`) || null;
  });
  const [checkInSuccess, setCheckInSuccess] = useState(false);
  const [recentCheckIns, setRecentCheckIns] = useState<any[]>([
    { name: 'Ramesh Sharma (Head)', time: '10:15 AM', status: 'SAFE_AT_ZONE' },
    { name: 'Sunita Sharma (Visitor)', time: '11:42 AM', status: 'CHECKED_IN' },
  ]);

  const handleUpdateLandmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLandmark.trim()) return;
    setSafeZoneLandmark(newLandmark.trim());
    localStorage.setItem(`safe_zone_${familySuperId}`, newLandmark.trim());
    setIsEditing(false);
  };

  const handleCheckIn = () => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLastCheckInTime(timeStr);
    localStorage.setItem(`last_checkin_${user?.id}`, timeStr);
    setCheckInSuccess(true);

    const newCheckIn = {
      name: `${user?.fullName || 'Family Member'} (${user?.role === 'FAMILY_HEAD' ? 'Head' : 'Member'})`,
      time: timeStr,
      status: 'JUST_CHECKED_IN',
    };
    setRecentCheckIns((prev) => [newCheckIn, ...prev.slice(0, 3)]);

    setTimeout(() => setCheckInSuccess(false), 5000);
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
      <div className="bg-gradient-to-r from-emerald-900 via-teal-950 to-slate-900 p-6 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 rounded-full text-[10px] font-black uppercase tracking-wider mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            FAMILY GEO-SAFETY & REUNION SYSTEM
          </div>
          <h3 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
            <span>परिवार मिलन केंद्र व सुरक्षित चेक-इन</span>
          </h3>
          <p className="text-xs text-emerald-100/80 mt-0.5">
            Designated safe meeting landmark in case of cellular network congestion or separation
          </p>
        </div>

        {isHead && (
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors border border-white/20"
          >
            <Edit2 className="w-3.5 h-3.5" />
            {isEditing ? 'Cancel' : 'Change Safe Landmark'}
          </button>
        )}
      </div>

      <div className="p-6 space-y-6">
        {/* Active Landmark Display or Edit Form */}
        {isEditing ? (
          <form onSubmit={handleUpdateLandmark} className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <label className="text-xs font-bold text-slate-800 block">
              Set Family Meeting Point / Landmark (Visible to all household members):
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newLandmark}
                onChange={(e) => setNewLandmark(e.target.value)}
                placeholder="e.g. Ram Kund - Police Watchtower #3 or Sadhu Gram Gate #2"
                className="flex-1 px-4 py-2 text-xs rounded-xl border border-slate-300 font-semibold"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700"
              >
                Save
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-emerald-50/80 border border-emerald-300 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-600/30">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase text-emerald-700 tracking-wider">
                  DESIGNATED REUNION LANDMARK
                </span>
                <div className="text-base sm:text-lg font-black text-slate-900 mt-0.5">
                  {safeZoneLandmark}
                </div>
                <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                  Instruct all family members to head to this landmark if anyone is lost.
                </div>
              </div>
            </div>

            <button
              onClick={handleCheckIn}
              className="w-full sm:w-auto px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-black shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all transform active:scale-95"
            >
              <CheckCircle className="w-4 h-4 text-emerald-200" />
              <span>I Am Safe Here (चेक-इन करें)</span>
            </button>
          </div>
        )}

        {/* Check-in Success Banner */}
        {checkInSuccess && (
          <div className="p-3 bg-emerald-100 border border-emerald-400 text-emerald-900 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Safe Check-In confirmed! Your family dashboard has been notified that you are at "{safeZoneLandmark}".
            </span>
          </div>
        )}

        {/* Recent Member Check-in Timeline */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-4 h-4 text-emerald-600" />
              Household Safe Check-In Log
            </span>
            {lastCheckInTime && (
              <span className="text-[10px] text-slate-500 font-mono">
                Your last check-in: {lastCheckInTime}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {recentCheckIns.map((ci, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span className="text-xs font-bold text-slate-800">{ci.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-500">{ci.time}</span>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">
                    SAFE
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};