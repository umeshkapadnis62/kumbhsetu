import React from 'react';
import { ShieldCheck, AlertTriangle, LifeBuoy, Heart, Users, MapPin, PhoneCall } from 'lucide-react';

export const SafetyGuidePage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-100 text-orange-900 rounded-full text-xs font-bold uppercase">
          <LifeBuoy className="w-3.5 h-3.5" />
          Pilgrim Welfare
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
          Safety & Holy Snan Guidelines
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Essential protocols for safe participation in the Nashik–Trimbakeshwar Kumbh Mela.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1 */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-base text-slate-900">Family & Child Protection</h3>
          <ul className="space-y-2 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
            <li>Always ensure every family member carries their KumbhSetu digital ID card or printed QR badge.</li>
            <li>For children and elderly family members, pin their visitor badge to clothing or wrist.</li>
            <li>Agree on an unmistakable physical rendezvous point (e.g. Tapovan Gate 2 or Ram Kund Clock Tower) before entering heavy crowds.</li>
            <li>If a member is lost, file an immediate Missing Person report on your dashboard to activate sector searches.</li>
          </ul>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
            <MapPin className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-base text-slate-900">Sacred Ghat & Bathing Rules</h3>
          <ul className="space-y-2 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
            <li>Bathe strictly inside marked steel safety barricades along Ram Kund and Godavari banks.</li>
            <li>Never dive into deep water or swim across marked river boundaries. Strong currents exist downstream.</li>
            <li>Respect the Shahi Snan royal procession timings reserved for holy Akharas and Sadhu saints.</li>
            <li>Exit the ghat steps promptly after completing your holy dip to allow fellow devotees to enter safely.</li>
          </ul>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center font-bold">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-base text-slate-900">Crowd Surge & Stampede Prevention</h3>
          <ul className="space-y-2 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
            <li>Follow one-way marked pedestrian corridors strictly. Never attempt to push against the flow.</li>
            <li>Stay calm during halts. Dense crowds will be regulated section by section at designated holding enclosures.</li>
            <li>If you feel trapped or encounter a barricade breach, tap the Red SOS button on your KumbhSetu app immediately.</li>
            <li>Avoid carrying oversized luggage or metallic suitcases through the ghat core zones.</li>
          </ul>
        </div>

        {/* Card 4 */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
            <Heart className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-base text-slate-900">Health, Hydration & Sanitation</h3>
          <ul className="space-y-2 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
            <li>Drink purified water only from marked municipal RO kiosks and designated drinking water points.</li>
            <li>Keep prescribed medicines and oral rehydration salts (ORS) handy in daytime heat.</li>
            <li>Emergency first aid and cardiac response booths are stationed every 500 meters along major pilgrim routes.</li>
            <li>Use the designated bio-toilet complexes in Tapovan, Panchavati, and Trimbakeshwar to keep sacred ghats clean.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
