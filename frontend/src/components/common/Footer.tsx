import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, PhoneCall, AlertTriangle, Heart, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Disclaimer Banner */}
        <div className="bg-amber-950/40 border border-amber-800/60 rounded-2xl p-4 sm:p-5 mb-12 flex flex-col sm:flex-row items-start sm:items-center gap-4 text-xs">
          <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="text-amber-200/90 leading-relaxed">
            <strong className="text-amber-100 font-bold block mb-0.5">Platform Clarification & Legal Notice:</strong>
            KumbhSetu is an independently developed digital platform engineered to assist pilgrims, family safety,
            and lost-person reunification during the Nashik–Trimbakeshwar Kumbh Mela. It is not an officially
            government-authorized entity and can be integrated with authorized government agencies upon formal sanction.
            Digital IDs issued are platform registration identifiers, not government documents.
          </div>
        </div>

        {/* 4 Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white flex items-center justify-center font-black text-xl shadow-md">
                🕉
              </div>
              <span className="font-extrabold text-xl text-white tracking-tight">
                Kumbh<span className="text-orange-500">Setu</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Smart Kumbh Mela Digital Identity, Family Safety & Assistance Platform. Connecting millions of pilgrims
              with unified family super IDs, emergency assistance, and rapid reunification.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>MSG91 Real SMS OTP Enabled</span>
            </div>
          </div>

          {/* Quick Access */}
          <div>
            <h4 className="text-white font-bold text-sm mb-3 tracking-wide">Key Features</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/register-family" className="hover:text-orange-400 transition-colors">
                  Family Super ID System
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-orange-400 transition-colors">
                  Interactive Nashik Ghats Map
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-orange-400 transition-colors">
                  Mobile OTP Authentication
                </Link>
              </li>
              <li>
                <Link to="/lost-and-found" className="hover:text-orange-400 transition-colors">
                  Lost & Found AI Directory
                </Link>
              </li>
              <li>
                <Link to="/safety-guide" className="hover:text-orange-400 transition-colors">
                  Missing Person Reunification
                </Link>
              </li>
              <li>
                <Link to="/announcements" className="hover:text-orange-400 transition-colors">
                  Official Advisories & Bulletins
                </Link>
              </li>
            </ul>
          </div>

          {/* Verified Helplines */}
          <div>
            <h4 className="text-white font-bold text-sm mb-3 tracking-wide flex items-center gap-1.5">
              <PhoneCall className="w-4 h-4 text-red-500" />
              Official Emergency Helplines
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800">
                <span>National Emergency / Police:</span>
                <strong className="text-orange-400 text-sm font-mono">112</strong>
              </li>
              <li className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800">
                <span>Medical Ambulance:</span>
                <strong className="text-orange-400 text-sm font-mono">108</strong>
              </li>
              <li className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800">
                <span>Fire & Rescue Force:</span>
                <strong className="text-orange-400 text-sm font-mono">101</strong>
              </li>
              <li className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800">
                <span>Women Helpline:</span>
                <strong className="text-orange-400 text-sm font-mono">1091</strong>
              </li>
            </ul>
          </div>

          {/* Legal & Compliance */}
          <div>
            <h4 className="text-white font-bold text-sm mb-3 tracking-wide">Governance & Privacy</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/privacy" className="hover:text-orange-400 transition-colors">
                  Privacy Policy (DPDP Act)
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-orange-400 transition-colors">
                  Terms of Service & Usage
                </Link>
              </li>
              <li>
                <span className="text-slate-500">Target Gathering:</span>
                <div className="font-semibold text-slate-300 mt-0.5">Nashik–Trimbakeshwar Kumbh Mela</div>
              </li>
              <li>
                <span className="text-slate-500">Core Ghats:</span>
                <div className="text-slate-300">Ram Kund (Godavari) & Kushavarta Kund</div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            &copy; {new Date().getFullYear()} KumbhSetu Digital Identity & Safety Platform. Engineered for Public
            Welfare.
          </div>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="hover:text-slate-300">
              Privacy
            </Link>
            <span>•</span>
            <Link to="/terms" className="hover:text-slate-300">
              Terms
            </Link>
            <span>•</span>
            <a
              href="http://localhost:5000/api/docs"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 hover:text-slate-300"
            >
              API Docs <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
