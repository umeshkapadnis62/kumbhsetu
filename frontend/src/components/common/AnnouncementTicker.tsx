import React, { useEffect, useState } from 'react';
import { AlertTriangle, ChevronRight } from 'lucide-react';
import api from '../../services/api';
import { Announcement } from '../../types';

export const AnnouncementTicker: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const res = await api.get('/announcements');
        if (res.data?.success && res.data.data) {
          setAnnouncements(res.data.data);
        }
      } catch (err) {
        console.warn('Could not load announcements', err);
      }
    };
    fetchAnnouncements();
  }, []);

  if (announcements.length === 0) return null;

  const urgent = announcements.find((a) => a.priority === 'CRITICAL' || a.category === 'URGENT') || announcements[0];

  return (
    <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 text-white text-xs sm:text-sm font-medium py-2 px-4 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="flex items-center gap-1 bg-black/20 text-white px-2 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider shrink-0 animate-pulse">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
            Advisory
          </span>
          <span className="font-semibold shrink-0">{urgent.title}:</span>
          <span className="truncate opacity-95">{urgent.content}</span>
        </div>
        <a
          href="/announcements"
          className="shrink-0 flex items-center gap-1 text-xs font-semibold underline underline-offset-2 hover:text-amber-200 transition-colors"
        >
          View All <ChevronRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
