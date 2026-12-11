import React from 'react';

export const TermsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-xs text-slate-700 leading-relaxed">
      <div className="text-center space-y-2 pb-6 border-b border-slate-200">
        <h1 className="text-3xl font-black text-slate-900">Terms of Service & Platform Usage</h1>
        <p className="text-slate-500">Guidelines for pilgrims and field officers on KumbhSetu.</p>
      </div>

      <div className="space-y-6">
        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-slate-900">1. Nature of Platform</h2>
          <p>
            KumbhSetu is an independently engineered digital welfare application. Digital badges (Family Super ID and
            Individual Visitor ID) issued through KumbhSetu are event registration identifiers designed to facilitate
            crowd safety and reunification; they do not constitute official government-issued photo identity cards (such
            as Aadhaar, Passport, or Voter ID).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-slate-900">2. Emergency Assistance Clarification</h2>
          <p>
            While KumbhSetu immediately relays distress signals to registered field officers and control rooms, the
            platform itself cannot guarantee emergency arrival times under extreme crowd congestion. In imminent
            life-threatening conditions, users are strongly urged to dial National Emergency Helplines 112 (Police) or
            108 (Medical) immediately.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-slate-900">3. Prohibition of False Distress & Hoaxes</h2>
          <p>
            Deliberately transmitting false SOS alerts, frivolous complaints, or fabricated missing person reports is a
            punishable offense under relevant provisions of the Indian Penal Code and disaster management laws.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-slate-900">4. Family Head Authority & Consent</h2>
          <p>
            The Family Head registers household members upon mutual family consent. Adult members retain full authority
            to unlink their personal accounts or create independent profiles.
          </p>
        </section>
      </div>
    </div>
  );
};
