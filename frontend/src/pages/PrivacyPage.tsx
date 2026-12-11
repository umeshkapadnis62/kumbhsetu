import React from 'react';
import { ShieldCheck, Lock, EyeOff, UserCheck } from 'lucide-react';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-xs text-slate-700 leading-relaxed">
      <div className="text-center space-y-2 pb-6 border-b border-slate-200">
        <h1 className="text-3xl font-black text-slate-900">Privacy Policy</h1>
        <p className="text-slate-500">
          Compliant with the Digital Personal Data Protection (DPDP) Act, 2023 of India.
        </p>
      </div>

      <div className="space-y-6">
        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-slate-900">1. Data Minimization & Collection Purpose</h2>
          <p>
            KumbhSetu collects only information strictly necessary to provide digital identification, emergency SOS
            dispatch, missing-person searches, and grievance management during the Nashik–Trimbakeshwar Kumbh Mela.
            Collected fields include Mobile Number (for OTP authentication), Pilgrim Name, Age, Gender, Household
            Relation, and Voluntary Emergency Contacts.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-slate-900">2. Real Mobile OTP & Cryptographic Safeguards</h2>
          <p>
            Mobile numbers are authenticated using one-time passwords delivered via verified Indian SMS gateways (MSG91).
            We store only cryptographic SHA-256 hashes of generated OTPs. Passwords are encrypted using salted bcrypt
            hashes.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-slate-900">3. QR Code Privacy & Anti-Leakage Safeguards</h2>
          <p>
            Public scanning of a KumbhSetu QR code reveals <strong>zero personally identifiable phone numbers or home addresses</strong>.
            The QR code encodes a high-entropy random token that verifies only registration validity, pilgrim name, age,
            and special assistance needs, providing a secure bridge to alert the Family Head or control room.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-slate-900">4. Location Privacy (No Continuous Live Tracking)</h2>
          <p>
            KumbhSetu does NOT perform background continuous GPS tracking. Location data is captured solely when a user
            voluntarily triggers an Emergency SOS signal or files a location-tagged report.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-slate-900">5. Right to Erasure & Account Deactivation</h2>
          <p>
            Pilgrims have the right to request data access, correction, or complete household account deactivation at
            any time through their dashboard settings or by contacting our Data Protection Officer.
          </p>
        </section>
      </div>
    </div>
  );
};
