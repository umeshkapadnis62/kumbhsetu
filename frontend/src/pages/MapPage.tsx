import React from 'react';
import { Compass, MapPin, Phone, Shield } from 'lucide-react';
import { FacilityMap } from '../components/common/FacilityMap';
import { GhatCongestionWidget } from '../components/common/GhatCongestionWidget';

export const MapPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-100 text-orange-900 rounded-full text-xs font-bold uppercase">
          <Compass className="w-3.5 h-3.5" />
          Interactive Pilgrim Navigation
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
          Nashik & Trimbakeshwar Facilities Map
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Locate sacred bathing ghats (Ram Kund, Kushavarta), police posts, emergency medical field units, lost & found
          depots, and RO drinking water points.
        </p>
      </div>

      {/* Live Ghat Congestion & Crowd Status */}
      <GhatCongestionWidget />

      <FacilityMap height="600px" />

      {/* Emergency Ghat Assistance Notice */}
      <div className="bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-red-600/30 rounded-2xl text-red-400">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-white">Need On-Ground Assistance?</h4>
            <p className="text-slate-400 mt-0.5">
              12 KumbhSetu Help Desks and 24/7 Police Assistance Booths are operational across Godavari Ghats and Trimbakeshwar.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-bold text-orange-400 shrink-0">
          <span>Police: 112</span>
          <span>•</span>
          <span>Ambulance: 108</span>
        </div>
      </div>
    </div>
  );
};
