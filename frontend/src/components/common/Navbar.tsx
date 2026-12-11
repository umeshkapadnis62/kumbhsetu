import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Bell,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  Compass,
  Users,
  AlertTriangle,
  FileText,
  LifeBuoy,
  Camera,
  Search,
  Sparkles,
  ChevronDown,
  Volume2,
  Waves,
  Sun,
  Flame,
  PhoneCall,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { EmergencySosModal } from './EmergencySosModal';
import { QrScannerModal } from './QrScannerModal';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [scannerModalOpen, setScannerModalOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [bellRinging, setBellRinging] = useState(false);

  // Synthesize authentic temple bell chime via Web Audio API (Zero external assets needed)
  const playTempleBell = () => {
    setBellRinging(true);
    setTimeout(() => setBellRinging(false), 1200);

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      // Fundamental frequency (Temple Bell D5 ~ 587.33 Hz + harmonics)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);
      osc1.frequency.exponentialRampToValueAtTime(587.33, ctx.currentTime + 0.5);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(1174.66, ctx.currentTime);

      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.2);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + 2.2);
      osc2.stop(ctx.currentTime + 2.2);
    } catch {
      // Audio not supported in environment
    }
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'SUPER_ADMIN':
        return '/dashboard/super-admin';
      case 'DEPARTMENT_ADMIN':
        return '/dashboard/department';
      case 'SECURITY_OFFICER':
      case 'VOLUNTEER':
        return '/dashboard/officer';
      case 'FAMILY_HEAD':
        return '/dashboard/family-head';
      case 'VISITOR':
      default:
        return '/dashboard/visitor';
    }
  };

  return (
    <>
      {/* 1. TOP VEDIC TELEMETRY & LIVE CROWD RIBBON */}
      <div className="bg-gradient-to-r from-navy-950 via-slate-900 to-orange-950 text-white text-[11px] py-1.5 px-4 sm:px-6 lg:px-8 border-b border-orange-500/20 relative z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Left: Sacred Event Tag & Ghat Status */}
          <div className="flex items-center gap-3 overflow-hidden text-ellipsis whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5 font-black text-amber-400 tracking-wide">
              <span>🕉️</span>
              <span className="hidden sm:inline">नाशिक–त्र्यंबकेश्वर महाकुंभ २०२७</span>
              <span className="sm:hidden font-mono text-white">कुंभसेतु २०२७</span>
            </span>

            <span className="hidden md:inline-block text-white/30">•</span>

            <span className="hidden md:inline-flex items-center gap-1.5 text-slate-300 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span>गोदावरी रामकुंड:</span>
              <strong className="text-emerald-400 font-bold">सुगम स्नान (Wait ~18m)</strong>
            </span>

            <span className="hidden lg:inline-block text-white/30">•</span>

            <span className="hidden lg:inline-flex items-center gap-1 text-slate-300">
              <Sun className="w-3 h-3 text-amber-400" />
              <span>नाशिक: 27°C</span>
            </span>
          </div>

          {/* Right: Temple Bell Chime, Muhurat & Emergency Dialers */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {/* Interactive Temple Bell Chime */}
            <button
              type="button"
              onClick={playTempleBell}
              className={`px-2 py-0.5 rounded-lg bg-white/10 hover:bg-orange-500/30 text-amber-300 border border-amber-400/30 text-[10px] font-bold flex items-center gap-1 transition-all transform active:scale-95 ${
                bellRinging ? 'animate-bounce text-amber-200 bg-orange-600' : ''
              }`}
              title="Click to ring divine Temple Bell (मंदिर घंटी ध्वनि)"
            >
              <span>🔔</span>
              <span className="hidden sm:inline">मंदिर घंटी</span>
            </button>

            {/* Next Shahi Snan Pill */}
            <div className="hidden sm:inline-flex items-center gap-1 text-orange-200/90 font-mono text-[10px] bg-orange-500/10 px-2 py-0.5 rounded-md border border-orange-400/20">
              <Flame className="w-2.5 h-2.5 text-amber-400" />
              <span>शाही स्नान: 06 FEB</span>
            </div>

            {/* Helplines */}
            <div className="flex items-center gap-2 font-bold font-mono text-[10px] text-white">
              <span className="text-red-400 flex items-center gap-1">
                <PhoneCall className="w-2.5 h-2.5" /> 112
              </span>
              <span className="text-white/30">|</span>
              <span className="text-amber-400">108</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVIGATION HEADER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
            {/* Brand Logo */}
            <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-orange-600 via-amber-500 to-orange-500 text-white flex items-center justify-center font-black text-xl sm:text-2xl shadow-lg shadow-orange-500/25 group-hover:scale-105 transition-transform">
                🕉
              </div>
              <div className="flex flex-col">
                <span className="font-black text-xl sm:text-2xl text-slate-900 tracking-tight leading-none">
                  Kumbh<span className="text-orange-600">Setu</span>
                </span>
                <span className="text-[9px] sm:text-[10px] text-slate-500 font-bold tracking-wide mt-0.5">
                  Smart Digital Identity & Safety
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden xl:flex items-center gap-1 lg:gap-2 text-xs font-bold text-slate-700">
              <Link
                to="/map"
                className="px-3 py-2 rounded-xl hover:bg-orange-50 hover:text-orange-600 transition-colors flex items-center gap-1.5"
              >
                <Compass className="w-3.5 h-3.5 text-orange-500" />
                <span>Map & Ghats</span>
              </Link>

              <Link
                to="/register-family"
                className="px-3 py-2 rounded-xl hover:bg-orange-50 hover:text-orange-600 transition-colors flex items-center gap-1.5"
              >
                <Users className="w-3.5 h-3.5 text-orange-500" />
                <span>Family Super ID</span>
              </Link>

              <Link
                to="/lost-and-found"
                className="px-3 py-2 rounded-xl hover:bg-orange-50 hover:text-orange-600 transition-colors flex items-center gap-1.5 relative"
              >
                <Search className="w-3.5 h-3.5 text-orange-500" />
                <span>Lost & Found</span>
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
              </Link>

              {/* More Services Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setServicesDropdownOpen(!servicesDropdownOpen)}
                  onBlur={() => setTimeout(() => setServicesDropdownOpen(false), 200)}
                  className="px-3 py-2 rounded-xl hover:bg-slate-100 text-slate-700 transition-colors flex items-center gap-1"
                >
                  <span>Pilgrim Services</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {servicesDropdownOpen && (
                  <div className="absolute left-0 mt-1 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 text-xs z-50 animate-fadeIn">
                    <Link
                      to="/safety-guide"
                      className="px-4 py-2 hover:bg-orange-50 text-slate-800 flex items-center gap-2"
                    >
                      <LifeBuoy className="w-4 h-4 text-orange-600" />
                      <span>Safety & Snan Guidelines</span>
                    </Link>
                    <Link
                      to="/announcements"
                      className="px-4 py-2 hover:bg-orange-50 text-slate-800 flex items-center gap-2"
                    >
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                      <span>Official Bulletins & Advisories</span>
                    </Link>
                    <Link
                      to="/map"
                      className="px-4 py-2 hover:bg-orange-50 text-slate-800 flex items-center gap-2 border-t border-slate-100 mt-1"
                    >
                      <Waves className="w-4 h-4 text-sky-500" />
                      <span>Holy Dip Muhurats & Ghats</span>
                    </Link>
                  </div>
                )}
              </div>
            </nav>

            {/* Action Buttons & Authentication */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {/* Scan QR Badge Button */}
              <button
                type="button"
                onClick={() => setScannerModalOpen(true)}
                className="px-3 py-2 sm:px-3.5 sm:py-2.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl text-xs sm:text-xs font-black tracking-wide shadow-md shadow-orange-500/20 flex items-center gap-1.5 transition-all transform hover:scale-105 active:scale-95"
              >
                <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                <span>SCAN BADGE</span>
              </button>

              {/* Emergency Red SOS Button */}
              <button
                type="button"
                onClick={() => setSosModalOpen(true)}
                className="px-3 py-2 sm:px-3.5 sm:py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs sm:text-xs font-black tracking-wide shadow-md shadow-red-600/30 flex items-center gap-1.5 transition-all transform hover:scale-105 active:scale-95 animate-pulse"
              >
                <ShieldAlert className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>SOS</span>
              </button>

              {/* Authenticated State */}
              {isAuthenticated && user ? (
                <div className="relative">
                  <div className="flex items-center gap-1.5">
                    {/* Dashboard Button */}
                    <button
                      type="button"
                      onClick={() => navigate(getDashboardPath())}
                      className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                    >
                      Dashboard
                    </button>

                    {/* Notification Bell */}
                    <button
                      type="button"
                      onClick={() => navigate(getDashboardPath())}
                      className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
                      title="Notifications"
                    >
                      <Bell className="w-4 h-4" />
                      {unreadCount > 0 && (
                        <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-orange-600 text-white rounded-full text-[8px] font-black flex items-center justify-center">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </button>

                    {/* User Avatar */}
                    <button
                      type="button"
                      onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                      className="flex items-center gap-1.5 p-1 rounded-xl hover:bg-slate-100 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-800 font-black text-xs flex items-center justify-center border border-orange-300 shadow-xs">
                        {user.fullName.charAt(0).toUpperCase()}
                      </div>
                    </button>
                  </div>

                  {/* Profile Dropdown */}
                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 text-xs z-50 animate-fadeIn">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <div className="font-bold text-slate-900 truncate">{user.fullName}</div>
                        <div className="text-slate-500 font-mono text-[11px] truncate">{user.phone}</div>
                        <span className="inline-block mt-1 px-2 py-0.5 bg-orange-100 text-orange-800 rounded-md font-extrabold text-[10px] uppercase">
                          {user.role.replace('_', ' ')}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          navigate(getDashboardPath());
                        }}
                        className="w-full px-4 py-2 text-left font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <UserIcon className="w-4 h-4 text-slate-400" />
                        My Role Dashboard
                      </button>

                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          logout();
                        }}
                        className="w-full px-4 py-2 text-left font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 border-t border-slate-100 mt-1"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Unauthenticated State */
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <Link
                    to="/login"
                    className="px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs font-bold text-slate-700 hover:text-orange-600 transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register-family"
                    className="hidden sm:inline-flex px-3.5 py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-extrabold shadow-sm transition-all"
                  >
                    Register Family
                  </Link>
                </div>
              )}

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="xl:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-xl"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2.5 text-xs font-bold">
            <Link
              to="/map"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 p-2.5 rounded-xl text-slate-700 hover:bg-orange-50 hover:text-orange-600"
            >
              <Compass className="w-4 h-4 text-orange-500" />
              <span>Map & Ghat Facilities</span>
            </Link>

            <Link
              to="/register-family"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 p-2.5 rounded-xl text-slate-700 hover:bg-orange-50 hover:text-orange-600"
            >
              <Users className="w-4 h-4 text-orange-500" />
              <span>Register Family Super ID</span>
            </Link>

            <Link
              to="/lost-and-found"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 p-2.5 rounded-xl text-slate-700 hover:bg-orange-50 hover:text-orange-600"
            >
              <Search className="w-4 h-4 text-orange-500" />
              <span>Lost & Found AI Directory</span>
            </Link>

            <Link
              to="/safety-guide"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 p-2.5 rounded-xl text-slate-700 hover:bg-orange-50 hover:text-orange-600"
            >
              <LifeBuoy className="w-4 h-4 text-orange-500" />
              <span>Safety & Snan Guidelines</span>
            </Link>

            <Link
              to="/announcements"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 p-2.5 rounded-xl text-slate-700 hover:bg-orange-50 hover:text-orange-600"
            >
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>Official Bulletins & Advisories</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setScannerModalOpen(true);
              }}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-center rounded-xl font-black text-xs flex items-center justify-center gap-2 shadow-sm"
            >
              <Camera className="w-4 h-4" />
              Scan Any QR Badge / Visitor ID
            </button>

            {isAuthenticated ? (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate(getDashboardPath());
                }}
                className="w-full text-left p-2.5 rounded-xl bg-slate-900 text-white font-bold"
              >
                Go to My Dashboard
              </button>
            ) : (
              <div className="pt-2 flex flex-col gap-2">
                <Link
                  to="/register-family"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 bg-orange-600 text-white text-center rounded-xl font-bold"
                >
                  Register Your Family
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 border border-slate-300 text-slate-700 text-center rounded-xl font-bold"
                >
                  Visitor / Admin Login
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Emergency SOS Modal */}
      <EmergencySosModal isOpen={sosModalOpen} onClose={() => setSosModalOpen(false)} />

      {/* QR Scanner Modal */}
      <QrScannerModal isOpen={scannerModalOpen} onClose={() => setScannerModalOpen(false)} />
    </>
  );
};