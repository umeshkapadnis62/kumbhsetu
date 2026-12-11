import React, { useState, useEffect } from 'react';
import { Sparkles, Calendar, Clock, Flame, ChevronRight, Award } from 'lucide-react';

interface ShahiDate {
  title: string;
  hindiTitle: string;
  date: string;
  targetDate: string; // ISO string
  significance: string;
  akhadaOrder: string;
  isMain: boolean;
}

export const ShahiSnanCountdown: React.FC = () => {
  const shahiDates: ShahiDate[] = [
    {
      title: '1st Shahi Snan (Makar Sankranti)',
      hindiTitle: 'प्रथम शाही स्नान (मकर संक्रांति)',
      date: '14 January 2027',
      targetDate: '2027-01-14T04:15:00',
      significance: 'Sun enters Capricorn (Uttarayan). Traditional sacred flag hoisting and first holy dip of Sadhus.',
      akhadaOrder: 'Niranjani & Juna Akhada lead the procession',
      isMain: false,
    },
    {
      title: '2nd Shahi Snan (Mauni Amavasya)',
      hindiTitle: 'द्वितीय मुख्य महा-शाही स्नान (मौनी अमावस्या)',
      date: '06 February 2027',
      targetDate: '2027-02-06T03:30:00',
      significance: 'Peak celestial conjunction. Largest sacred congregation with over 1.5 crore pilgrims performing silent immersion.',
      akhadaOrder: 'All 13 Traditional Akhadas with gold & silver palanquins',
      isMain: true,
    },
    {
      title: '3rd Shahi Snan (Basant Panchami)',
      hindiTitle: 'तृतीय शाही स्नान (बसंत पंचमी)',
      date: '11 February 2027',
      targetDate: '2027-02-11T05:00:00',
      significance: 'Sacred invocation of Goddess Saraswati and spring blessings at Godavari Ram Kund.',
      akhadaOrder: 'Bairagi & Udasin Akhadas lead procession',
      isMain: false,
    },
    {
      title: 'Maha Shivratri Shahi Snan',
      hindiTitle: 'महाशिवरात्रि अमृत स्नान (त्र्यंबकेश्वर)',
      date: '06 March 2027',
      targetDate: '2027-03-06T03:45:00',
      significance: 'Sacred Rudra Abhishek and Amrit Snan at Kushavarta Kund Trimbakeshwar Jyotirlinga.',
      akhadaOrder: 'Nath Sampradaya & Shaivite Sanyasis',
      isMain: false,
    },
  ];

  const [activeSnanIndex, setActiveSnanIndex] = useState(1); // Default to Mauni Amavasya
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const activeSnan = shahiDates[activeSnanIndex];

  useEffect(() => {
    const calculateTime = () => {
      const target = new Date(activeSnan.targetDate).getTime();
      const now = new Date().getTime();
      const difference = target - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [activeSnan]);

  return (
    <div className="bg-gradient-to-br from-orange-950 via-slate-900 to-navy-950 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-orange-500/30 relative overflow-hidden">
      {/* Decorative Mandala Glow */}
      <div className="absolute -top-24 -right-24 w-80 h-80 bg-orange-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-500/20 text-orange-300 border border-orange-400/30 rounded-full text-[10px] font-black uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              SACRED ASTROLOGICAL CONJUNCTION & SHAHI SNAN
            </div>
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2">
              <span>शाही स्नान अमृत मुहूर्त</span>
            </h3>
            <p className="text-xs text-orange-200/80 mt-0.5">
              Guru in Taurus (वृषभ राशि) & Sun in Aries (मेष राशि) sacred planetary alignment
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/20 self-start sm:self-auto">
            <span className="text-[10px] text-orange-300 block font-bold uppercase">Daily Godavari Aarti</span>
            <span className="text-xs font-mono font-black text-white">06:30 AM & 07:15 PM</span>
          </div>
        </div>

        {/* Selected Snan Card */}
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 bg-orange-500 text-white text-[10px] font-black rounded-full uppercase">
                  {activeSnan.isMain ? '★ MAIN MAHAKUMBH BATH' : 'AUSPICIOUS SNAN'}
                </span>
                <span className="text-xs text-orange-300 font-mono font-bold">{activeSnan.date}</span>
              </div>
              <h4 className="text-xl sm:text-2xl font-black text-white mt-1">{activeSnan.hindiTitle}</h4>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                {activeSnan.significance}
              </p>
            </div>

            {/* Countdown Flip Counters */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="bg-slate-900/80 border border-orange-500/40 rounded-xl px-3 py-2 text-center min-w-[54px]">
                <div className="text-2xl font-black text-amber-400 font-mono">{timeLeft.days}</div>
                <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Days</div>
              </div>
              <span className="text-orange-400 font-bold text-xl">:</span>
              <div className="bg-slate-900/80 border border-orange-500/40 rounded-xl px-3 py-2 text-center min-w-[50px]">
                <div className="text-2xl font-black text-amber-400 font-mono">
                  {timeLeft.hours.toString().padStart(2, '0')}
                </div>
                <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Hours</div>
              </div>
              <span className="text-orange-400 font-bold text-xl">:</span>
              <div className="bg-slate-900/80 border border-orange-500/40 rounded-xl px-3 py-2 text-center min-w-[50px]">
                <div className="text-2xl font-black text-amber-400 font-mono">
                  {timeLeft.minutes.toString().padStart(2, '0')}
                </div>
                <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Mins</div>
              </div>
              <span className="text-orange-400 font-bold text-xl">:</span>
              <div className="bg-slate-900/80 border border-orange-500/40 rounded-xl px-3 py-2 text-center min-w-[50px]">
                <div className="text-2xl font-black text-orange-400 font-mono">
                  {timeLeft.seconds.toString().padStart(2, '0')}
                </div>
                <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">Secs</div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between text-xs text-orange-200 gap-2">
            <div>
              <span className="text-orange-400 font-bold">Akhada Bathing Order: </span>
              <span>{activeSnan.akhadaOrder}</span>
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              Brahmamuhurta Window: 03:45 AM - 06:15 AM
            </div>
          </div>
        </div>

        {/* Other Shahi Dates Horizontal Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {shahiDates.map((snan, index) => (
            <button
              key={snan.title}
              onClick={() => setActiveSnanIndex(index)}
              className={`p-3 rounded-2xl text-left border transition-all ${
                activeSnanIndex === index
                  ? 'bg-orange-600/30 border-orange-400 text-white shadow-lg shadow-orange-600/20'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <div className="text-[10px] font-bold text-orange-300 font-mono">{snan.date}</div>
              <div className="text-xs font-bold truncate mt-0.5">{snan.hindiTitle.split('(')[0]}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};