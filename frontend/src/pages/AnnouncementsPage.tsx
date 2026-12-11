import React, { useEffect, useState } from 'react';
import { AlertTriangle, Clock, Calendar, CheckCircle } from 'lucide-react';
import api from '../services/api';
import { Announcement } from '../types';

export const AnnouncementsPage: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const res = await api.get('/announcements');
        if (res.data?.success && res.data.data) {
          setAnnouncements(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnnouncements();
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-100 text-orange-900 rounded-full text-xs font-bold uppercase">
          <AlertTriangle className="w-3.5 h-3.5" />
          Real-Time Information
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
          Official Bulletins & Advisories
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Live crowd advisories, traffic diversions, Shahi Snan procession notices, and weather advisories.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs">Loading announcements...</div>
      ) : announcements.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 text-slate-500 text-xs">
          No active announcements posted at this time.
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((ann) => (
            <div
              key={ann.id}
              className={`p-6 rounded-3xl border transition-all ${
                ann.priority === 'CRITICAL'
                  ? 'border-red-300 bg-red-50/40'
                  : ann.priority === 'HIGH'
                  ? 'border-amber-300 bg-amber-50/30'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                    ann.priority === 'CRITICAL'
                      ? 'bg-red-600 text-white'
                      : ann.priority === 'HIGH'
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-800 text-white'
                  }`}
                >
                  {ann.category} • {ann.priority}
                </span>
                <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(ann.createdAt).toLocaleDateString()}
                </span>
              </div>
              <h3 className="font-extrabold text-base text-slate-900 mb-1">{ann.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{ann.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
