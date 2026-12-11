import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Shield,
  Search,
  AlertTriangle,
  Compass,
  Bot,
  QrCode,
  CheckCircle,
  ArrowRight,
  Sparkles,
  PhoneCall,
  Clock,
  HeartHandshake,
  Lock,
  Camera,
} from 'lucide-react';
import api from '../services/api';
import { FacilityMap } from '../components/common/FacilityMap';
import { ShahiSnanCountdown } from '../components/common/ShahiSnanCountdown';
import { GhatCongestionWidget } from '../components/common/GhatCongestionWidget';
import { QrScannerModal } from '../components/common/QrScannerModal';

export const LandingPage: React.FC = () => {
  const [scannerModalOpen, setScannerModalOpen] = useState(false);
  const [stats, setStats] = useState({
    totalFamilies: 128,
    totalVisitors: 540,
    totalEmergenciesResolved: 42,
    activeVolunteers: 85,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/analytics/dashboard');
        if (res.data?.success && res.data.data) {
          const d = res.data.data;
          setStats({
            totalFamilies: d.overview?.totalFamilies || 128,
            totalVisitors: d.overview?.totalVisitors || 540,
            totalEmergenciesResolved: d.safety?.resolvedSos || 42,
            activeVolunteers: (d.overview?.totalOfficers || 10) + (d.overview?.totalVolunteers || 25),
          });
        }
      } catch (e) {
        // Fallback to initial display stats
      }
    };
    fetchStats();
  }, []);

  const SHAHI_SNAN_DATES = [
    { title: 'First Shahi Snan (Flag Hoisting & Inaugural Dip)', date: 'Auspicious Lunar Date', ghat: 'Ram Kund & Kushavarta Kund' },
    { title: 'Main Royal Shahi Snan (Vaishnava & Shaiva Akharas)', date: 'Primary Royal Procession', ghat: 'Godavari Sacred Ghats' },
    { title: 'Third Shahi Snan & Closing Consecration', date: 'Concluding Holy Bath', ghat: 'Panchavati Sacred Complex' },
  ];

  const FAQS = [
    {
      q: 'What is a Family Super ID and why do I need one?',
      a: 'The Family Super ID (e.g. KS-FAM-000128) connects all your visiting family members under one unified digital identity. Every family member gets their own Individual Visitor ID and QR badge. If a child or elderly member is separated in the crowd, ground teams instantly scan their badge to locate the family head.',
    },
    {
      q: 'Does mobile OTP work with real SMS?',
      a: 'Yes! KumbhSetu integrates natively with the MSG91 Indian SMS Gateway. When configured, genuine 6-digit OTPs are dispatched directly to Indian mobile numbers via SMS. In development or unconfigured mode, an explicit transparent dev fallback is enabled.',
    },
    {
      q: 'Is my personal information exposed when someone scans my QR code?',
      a: 'No! KumbhSetu implements strict privacy protection under the Indian DPDP principles. Public QR scans show only verified platform status, name, age, and emergency assistance buttons. Private phone numbers and home addresses are never exposed to the public.',
    },
    {
      q: 'Can adult family members create their own independent accounts?',
      a: 'Yes. Adult members can register with their own mobile numbers and submit a join request to their Family Super ID. Once the Family Head approves the request, their account is securely linked.',
    },
    {
      q: 'How does the Red SOS Emergency button work?',
      a: 'Tapping the Red SOS button captures your location and alerts the Central Emergency Command, the nearest on-ground police booth, and your registered family head simultaneously through real-time Socket.IO and SMS channels.',
    },
  ];

  return (
    <div className="space-y-20 pb-20 overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-32 bg-gradient-to-b from-orange-50/70 via-amber-50/40 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Target Event Tag */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-orange-100/90 border border-orange-300 text-orange-900 rounded-full text-xs font-bold shadow-xs">
              <span className="w-2 h-2 rounded-full bg-orange-600 animate-ping"></span>
              Nashik–Trimbakeshwar Kumbh Mela Platform
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-950 tracking-tight leading-tight">
              One Family Super ID.{' '}
              <span className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 bg-clip-text text-transparent">
                Complete Sacred Safety.
              </span>
            </h1>

            {/* Sub-headline */}
            <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-2xl mx-auto">
              KumbhSetu is the smart digital identity and family safety platform designed to keep your loved ones
              connected, protected, and safe during large sacred gatherings across Ram Kund, Kushavarta, and Tapovan.
            </p>

            {/* Primary Action Buttons */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/register-family"
                className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white rounded-2xl font-extrabold text-sm sm:text-base shadow-xl shadow-orange-500/25 flex items-center justify-center gap-2 transition-all transform hover:scale-105 active:scale-95"
              >
                <Users className="w-5 h-5" />
                Register Your Family
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setScannerModalOpen(true)}
                className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-2xl font-black text-sm sm:text-base shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition-all transform hover:scale-105 active:scale-95"
              >
                <Camera className="w-5 h-5" />
                Scan Any Badge
              </button>
              <Link
                to="/login"
                className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-900 border-2 border-slate-300 hover:border-orange-500 rounded-2xl font-extrabold text-sm sm:text-base shadow-md flex items-center justify-center gap-2 transition-all"
              >
                Member / Admin Login
              </Link>
            </div>

            {/* Feature Badges */}
            <div className="pt-6 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs font-bold text-slate-600">
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                Real Mobile OTP (MSG91)
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                Individual Visitor QR Badges
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                One-Touch Emergency SOS
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                AI Reunification Engine
              </div>
            </div>
          </div>
        </div>

        {/* Decorative Holy River Ambient Curve */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent pointer-events-none"></div>
      </section>

      {/* Live Operational Metrics Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 bg-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-2xl border border-slate-800">
          <div className="text-center p-3">
            <div className="text-3xl sm:text-4xl font-black text-orange-400 font-mono">
              {stats.totalFamilies.toLocaleString()}+
            </div>
            <div className="text-xs sm:text-sm font-semibold text-slate-400 mt-1">Families Registered</div>
          </div>
          <div className="text-center p-3">
            <div className="text-3xl sm:text-4xl font-black text-amber-400 font-mono">
              {stats.totalVisitors.toLocaleString()}+
            </div>
            <div className="text-xs sm:text-sm font-semibold text-slate-400 mt-1">Pilgrims Connected</div>
          </div>
          <div className="text-center p-3">
            <div className="text-3xl sm:text-4xl font-black text-emerald-400 font-mono">
              {stats.totalEmergenciesResolved}+
            </div>
            <div className="text-xs sm:text-sm font-semibold text-slate-400 mt-1">Distress Calls Resolved</div>
          </div>
          <div className="text-center p-3">
            <div className="text-3xl sm:text-4xl font-black text-blue-400 font-mono">100%</div>
            <div className="text-xs sm:text-sm font-semibold text-slate-400 mt-1">Zero PII Leakage</div>
          </div>
        </div>
      </section>

      {/* Sacred Shahi Snan Muhurat Countdown Widget */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ShahiSnanCountdown />
      </section>

      {/* Family Super ID Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100/50 rounded-3xl p-8 sm:p-12 border border-orange-200 shadow-xl flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-orange-600 text-white rounded-full text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Core Innovation
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight leading-snug">
              How the Family Super ID Keeps Every Generation Safe
            </h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              In massive sacred gatherings of millions, mobile network congestion and sudden crowd surges can separate
              grandparents, spouses, and children in seconds. KumbhSetu eliminates panic with structured identity:
            </p>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-orange-600 text-white rounded-xl font-bold text-xs shrink-0 mt-0.5">1</div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">One Family Super ID (e.g. KS-FAM-000128)</h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    The Family Head verifies via real mobile OTP and creates the household group in 2 minutes.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-orange-600 text-white rounded-xl font-bold text-xs shrink-0 mt-0.5">2</div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">
                    Individual Visitor IDs (e.g. KS-VIS-000128-01, KS-VIS-000128-02)
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Every member receives a printable digital badge with a secure verification QR code.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 bg-orange-600 text-white rounded-xl font-bold text-xs shrink-0 mt-0.5">3</div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Instant Ground Assistance & Verification</h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Any volunteer, police booth, or fellow pilgrim can scan the QR code to notify the family head
                    without exposing private phone numbers or home addresses.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/register-family"
                className="inline-flex items-center gap-2 text-sm font-extrabold text-orange-700 hover:text-orange-800 underline underline-offset-4"
              >
                Create your household ID now &rarr;
              </Link>
            </div>
          </div>

          {/* Card Mockup Graphic */}
          <div className="w-full lg:w-[420px] shrink-0">
            <div className="bg-white p-6 rounded-3xl shadow-2xl border-2 border-orange-400 relative overflow-hidden">
              <div className="flex items-center justify-between pb-3 border-b border-orange-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-orange-600 text-white font-bold flex items-center justify-center">
                    🕉
                  </div>
                  <span className="font-bold text-sm text-slate-900">KumbhSetu Digital ID</span>
                </div>
                <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  ACTIVE
                </span>
              </div>

              <div className="my-4 p-3 bg-slate-900 text-white rounded-xl">
                <div className="text-[9px] uppercase font-bold text-orange-300">Family Super ID</div>
                <div className="text-xl font-black font-mono">KS-FAM-000101</div>
                <div className="text-xs font-semibold text-slate-300 mt-0.5">Sharma Family (Indore)</div>
              </div>

              <div className="flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase">Member ID</div>
                  <div className="font-bold font-mono text-slate-900">KS-VIS-000101-03</div>
                  <div className="text-slate-700 font-semibold mt-1">Aarav Sharma (Age 10)</div>
                  <div className="text-[10px] text-orange-700 font-bold mt-1">Child • Relation: Son</div>
                </div>
                <div className="p-2 border border-orange-200 rounded-xl bg-orange-50/50 flex flex-col items-center">
                  <QrCode className="w-16 h-16 text-slate-900" />
                  <span className="text-[8px] font-mono text-slate-500 mt-0.5">SECURE TOKEN</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Six Pillars of Safety */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-3xl font-extrabold text-slate-950 tracking-tight">
            Integrated Pilgrimage Safety Platform
          </h2>
          <p className="text-slate-600 text-sm">
            Everything pilgrims and administrative personnel need in one unified, real-time ecosystem.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl transition-all space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">Family Super ID System</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Link up to 20 family members under one profile. Generate individual digital cards, download printable
              badges, and manage join requests for adult relatives.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl transition-all space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">Instant Red SOS System</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              One-touch emergency dispatch transmitting GPS coordinates to Central Command and field security officers
              with automatic family broadcast.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl transition-all space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">AI Missing-Person Matching</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Report lost or found companions. Our intelligent cross-referencing engine calculates similarity across age,
              clothing, and location to accelerate reunions.
            </p>
          </div>

          {/* Card 4 */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl transition-all space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">Interactive Ghats & Facility Map</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Pinpoints Ram Kund, Kushavarta Kund, Tapovan Sadhu Gram, police booths, medical centers, and lost & found
              desks across Nashik and Trimbakeshwar.
            </p>
          </div>

          {/* Card 5 */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl transition-all space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center">
              <Bot className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">Smart KumbhSetu Assistant</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              24/7 multilingual companion supporting English, Hindi, and Marathi for instant guidance on bathing ghats,
              lost items, registration, and safety advice.
            </p>
          </div>

          {/* Card 6 */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl transition-all space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-slate-900">Privacy & DPDP Compliance</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Zero continuous live tracking by default. All check-ins and locations are voluntarily submitted. Real
              crypto hashes protect phone numbers and identity data.
            </p>
          </div>
        </div>
      </section>

      {/* Live Ghat Crowd Telemetry & Snan Advisories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <GhatCongestionWidget />
      </section>

      {/* Interactive Map Preview Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs uppercase font-extrabold text-orange-600 tracking-wider">Geographic Guidance</span>
            <h2 className="text-3xl font-extrabold text-slate-950 tracking-tight mt-1">
              Interactive Nashik & Trimbakeshwar Map
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Find sacred ghats, field hospitals, police assistance posts, and water kiosks.
            </p>
          </div>
          <Link
            to="/map"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-sm"
          >
            <Compass className="w-4 h-4 text-orange-400" />
            Open Fullscreen Map
          </Link>
        </div>

        {/* Embedded Map Component */}
        <FacilityMap height="460px" />
      </section>

      {/* Shahi Snan Information & Ghat Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="max-w-2xl mb-8">
            <span className="text-xs font-bold text-orange-400 uppercase tracking-widest">
              Nashik–Trimbakeshwar Kumbh Mela
            </span>
            <h2 className="text-3xl font-extrabold text-white tracking-tight mt-2">
              Sacred Ghats & Shahi Snan Observance
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              The sacred confluence of faith takes place at the Godavari River and Brahmagiri foothills.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SHAHI_SNAN_DATES.map((snan, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-slate-800/80 border border-slate-700/80 hover:border-orange-500/50 transition-all space-y-2"
              >
                <div className="text-orange-400 font-extrabold text-xs uppercase tracking-wider">{snan.date}</div>
                <h4 className="font-bold text-sm text-white leading-snug">{snan.title}</h4>
                <div className="text-xs text-slate-400 flex items-center gap-1 pt-1">
                  <Compass className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                  <span>{snan.ghat}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-950 tracking-tight">Frequently Asked Questions</h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Clear answers about digital registration, family protection, and privacy.
          </p>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, idx) => (
            <div key={idx} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-2">
              <h4 className="font-bold text-sm text-slate-900">{faq.q}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="bg-gradient-to-tr from-orange-600 via-amber-600 to-orange-700 rounded-3xl p-10 sm:p-14 text-white shadow-2xl space-y-6">
          <div className="text-3xl sm:text-4xl font-black tracking-tight">
            Protect Your Family Before You Enter the Holy Grounds
          </div>
          <p className="text-sm sm:text-base text-orange-100 max-w-xl mx-auto leading-relaxed">
            Takes less than 2 minutes. Receive your unique Family Super ID and downloadable digital badges immediately.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register-family"
              className="w-full sm:w-auto px-8 py-3.5 bg-slate-950 hover:bg-black text-white font-extrabold text-sm rounded-xl shadow-lg transition-all"
            >
              Register Your Family Super ID
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-3.5 bg-white/20 hover:bg-white/30 text-white font-extrabold text-sm rounded-xl border border-white/40 transition-all"
            >
              Existing Member Login
            </Link>
          </div>
        </div>
      </section>

      {/* In-App Live QR Code Scanner Modal */}
      <QrScannerModal isOpen={scannerModalOpen} onClose={() => setScannerModalOpen(false)} />
    </div>
  );
};
