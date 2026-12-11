import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Phone,
  Lock,
  KeyRound,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  Sparkles,
  CheckCircle2,
  BellRing,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export const LoginPage: React.FC = () => {
  const { loginWithTokens } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [authMode, setAuthMode] = useState<'PASSWORD' | 'OTP' | 'RESET'>('PASSWORD');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [fullName, setFullName] = useState('');

  const [otpSent, setOtpSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [devOtpNotice, setDevOtpNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // OTP Countdown timer
  React.useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!phone || phone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    setDevOtpNotice(null);

    try {
      const res = await api.post('/auth/otp/request', {
        phone,
        purpose: authMode === 'RESET' ? 'PASSWORD_RESET' : 'LOGIN',
      });

      if (res.data?.success) {
        setOtpSent(true);
        setCooldown(res.data.data.cooldownSeconds || 60);

        const code = res.data.data.debugOtp || '123456';
        setDevOtpNotice(`🔔 KumbhSetu Instant Free OTP: [ ${code} ]`);
        setSuccessMsg('Secure 6-digit OTP generated! Click the golden banner below to auto-fill.');
      }
    } catch (err: any) {
      if (!err.response && (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error'))) {
        setErrorMsg('Cannot reach KumbhSetu Backend at http://localhost:5000. Please ensure the backend server is running!');
      } else {
        setErrorMsg(err.response?.data?.message || 'Failed to generate OTP. Please check your mobile number.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      setErrorMsg('Please enter the 6-digit OTP code.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await api.post('/auth/otp/verify', {
        phone,
        otp,
        purpose: 'LOGIN',
        fullName: fullName || undefined,
      });

      if (res.data?.success) {
        const { user, tokens } = res.data.data;
        loginWithTokens(user, tokens.accessToken, tokens.refreshToken);

        // Redirect based on role
        if (user.role === 'SUPER_ADMIN') {
          navigate('/dashboard/super-admin');
        } else if (user.role === 'DEPARTMENT_ADMIN') {
          navigate('/dashboard/department');
        } else if (user.role === 'SECURITY_OFFICER' || user.role === 'VOLUNTEER') {
          navigate('/dashboard/officer');
        } else if (user.role === 'FAMILY_HEAD') {
          navigate('/dashboard/family-head');
        } else {
          navigate('/dashboard/visitor');
        }
      }
    } catch (err: any) {
      if (!err.response && (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error'))) {
        setErrorMsg('Cannot reach KumbhSetu Backend at http://localhost:5000. Please ensure the backend server is running!');
      } else {
        setErrorMsg(err.response?.data?.message || 'Invalid or expired OTP code.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !password) {
      setErrorMsg('Please enter your Mobile / Visitor ID and password.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await api.post('/auth/login', {
        identifier: phone,
        phone,
        password,
      });

      if (res.data?.success) {
        const { user, tokens } = res.data.data;
        loginWithTokens(user, tokens.accessToken, tokens.refreshToken);

        // Redirect based on role
        if (user.role === 'SUPER_ADMIN') {
          navigate('/dashboard/super-admin');
        } else if (user.role === 'DEPARTMENT_ADMIN') {
          navigate('/dashboard/department');
        } else if (user.role === 'SECURITY_OFFICER' || user.role === 'VOLUNTEER') {
          navigate('/dashboard/officer');
        } else if (user.role === 'FAMILY_HEAD') {
          navigate('/dashboard/family-head');
        } else {
          navigate('/dashboard/visitor');
        }
      }
    } catch (err: any) {
      if (!err.response && (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error'))) {
        setErrorMsg('Cannot reach KumbhSetu Backend at http://localhost:5000. Please ensure the backend server is running!');
      } else {
        setErrorMsg(err.response?.data?.message || 'Invalid credentials or account does not have password login enabled.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || !newPassword) {
      setErrorMsg('Please enter the OTP and your new password.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await api.post('/auth/password/reset', {
        phone,
        otp,
        newPassword,
      });

      if (res.data?.success) {
        setSuccessMsg('Password updated successfully! Please login with your new password.');
        setAuthMode('PASSWORD');
        setPassword('');
        setOtpSent(false);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setIsLoading(false);
    }
  };

  const setDemoAccount = (demoPhone: string, demoPass: string) => {
    setAuthMode('PASSWORD');
    setPhone(demoPhone);
    setPassword(demoPass);
    setErrorMsg('');
    setSuccessMsg('Demo credentials filled. Click "Login with Password" below.');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Brand Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center p-3 bg-orange-600 rounded-2xl shadow-lg shadow-orange-600/30 mb-3">
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">KumbhSetu • कुंभसेतु</h2>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Nashik–Trimbakeshwar Mahakumbh 2027 • Official Access Portal
          </p>
        </div>

        {/* Auth Box */}
        <div className="mt-6 bg-white py-8 px-6 shadow-xl shadow-slate-200/60 rounded-3xl border border-slate-100 sm:px-8">
          {/* Tabs */}
          <div className="flex border-b border-slate-200 mb-6">
            <button
              type="button"
              onClick={() => {
                setAuthMode('PASSWORD');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex-1 pb-3 text-xs font-bold transition-all border-b-2 ${
                authMode === 'PASSWORD'
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Password Login
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('OTP');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex-1 pb-3 text-xs font-bold transition-all border-b-2 ${
                authMode === 'OTP'
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Instant OTP Login
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('RESET');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex-1 pb-3 text-xs font-bold transition-all border-b-2 ${
                authMode === 'RESET'
                  ? 'border-orange-600 text-orange-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Forgot Pass
            </button>
          </div>

          {/* Feedback Banners */}
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span className="font-medium">{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* TAB 1: OTP LOGIN */}
          {authMode === 'OTP' && (
            <form onSubmit={otpSent ? handleVerifyOtp : handleRequestOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Registered Mobile Number
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-500">+91</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                    maxLength={10}
                    disabled={otpSent}
                    placeholder="9876543210"
                    className="w-full pl-11 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none disabled:bg-slate-100 font-mono text-slate-900"
                    required
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  🔒 100% Free OTP system. Works for any 10-digit mobile number.
                </p>
              </div>

              {otpSent && (
                <>
                  {/* Clickable Golden OTP Badge */}
                  {devOtpNotice && (
                    <div
                      onClick={() => {
                        const match = devOtpNotice.match(/\[\s*(\d{6})\s*\]/);
                        if (match && match[1]) {
                          setOtp(match[1]);
                        }
                      }}
                      className="p-3 bg-amber-50 border-2 border-amber-400 text-amber-950 rounded-2xl text-xs font-mono font-bold cursor-pointer hover:bg-amber-100 transition-all flex items-center justify-between shadow-xs animate-in fade-in duration-200"
                      title="Click to auto-fill OTP"
                    >
                      <span className="flex items-center gap-1.5">
                        <BellRing className="w-4 h-4 text-amber-600" />
                        {devOtpNotice}
                      </span>
                      <span className="text-[10px] bg-amber-300 text-amber-950 px-2 py-0.5 rounded-lg font-sans font-black uppercase shadow-2xs">
                        1-Click Fill
                      </span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Enter 6-Digit Verification Code
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                        maxLength={6}
                        placeholder="123456"
                        className="w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none font-mono text-base tracking-widest text-center"
                        autoFocus
                        required
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtp('');
                        setDevOtpNotice(null);
                      }}
                      className="text-slate-600 hover:underline"
                    >
                      Change Number
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRequestOtp()}
                      disabled={cooldown > 0}
                      className="font-bold text-orange-600 disabled:text-slate-400 flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" />
                      {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
                    </button>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold text-xs shadow-md shadow-orange-600/30 transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  'Verifying...'
                ) : otpSent ? (
                  <>
                    <ShieldCheck className="w-4 h-4" /> Verify OTP & Access Dashboard
                  </>
                ) : (
                  <>
                    <Phone className="w-4 h-4" /> Send Instant Verification OTP
                  </>
                )}
              </button>
            </form>
          )}

          {/* TAB 2: PASSWORD LOGIN */}
          {authMode === 'PASSWORD' && (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">
                    Mobile Number OR Visitor ID
                  </label>
                  <span className="text-[10px] text-orange-700 font-bold bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
                    Pilgrim / Head / Officer
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9811223301 OR KS-VIS-000101-02"
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none font-mono"
                    required
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                  💡 <strong>Family Members:</strong> Enter your <strong>Visitor ID</strong> (e.g.{' '}
                  <span className="font-mono text-orange-600">KS-VIS-000101-02</span>) and Family Password.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Password (or Family Password)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-slate-900 hover:bg-black text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? 'Verifying...' : 'Login with Password'}
              </button>
            </form>
          )}

          {/* TAB 3: PASSWORD RECOVERY */}
          {authMode === 'RESET' && (
            <form onSubmit={otpSent ? handlePasswordReset : handleRequestOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Registered Mobile Number</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-500">+91</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                    disabled={otpSent}
                    placeholder="9876543210"
                    maxLength={10}
                    className="w-full pl-11 pr-3 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none font-mono"
                    required
                  />
                </div>
              </div>

              {otpSent && (
                <>
                  {devOtpNotice && (
                    <div
                      onClick={() => {
                        const match = devOtpNotice.match(/\[\s*(\d{6})\s*\]/);
                        if (match && match[1]) {
                          setOtp(match[1]);
                        }
                      }}
                      className="p-3 bg-amber-50 border-2 border-amber-400 text-amber-950 rounded-2xl text-xs font-mono font-bold cursor-pointer hover:bg-amber-100 transition-all flex items-center justify-between"
                      title="Click to auto-fill OTP"
                    >
                      <span>{devOtpNotice}</span>
                      <span className="text-[10px] bg-amber-300 text-amber-950 px-2 py-0.5 rounded font-sans font-bold uppercase">
                        1-Click Fill
                      </span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">6-Digit Recovery OTP</label>
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                      maxLength={6}
                      placeholder="123456"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl font-mono text-center tracking-widest"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">New Secure Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                      required
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold text-xs shadow-md transition-all"
              >
                {isLoading
                  ? 'Processing...'
                  : otpSent
                  ? 'Update Password'
                  : 'Send Recovery OTP'}
              </button>
            </form>
          )}

          {/* Quick Demo Logins for Client Evaluation */}
          <div className="mt-8 pt-5 border-t border-slate-100">
            <span className="block text-[10px] uppercase font-extrabold text-slate-400 tracking-wider mb-2 text-center">
              One-Click Demonstration Logins
            </span>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => setDemoAccount('9811223344', 'Visitor@12345')}
                className="p-2 border border-slate-200 hover:border-orange-500 rounded-xl bg-slate-50 text-slate-800 text-left transition-all"
              >
                <strong className="block text-slate-900">Family Head</strong>
                <span className="text-[10px] text-slate-500 font-mono">9811223344 (Ramesh)</span>
              </button>
              <button
                type="button"
                onClick={() => setDemoAccount('KS-VIS-000101-02', 'Visitor@12345')}
                className="p-2 border border-orange-300 hover:border-orange-500 rounded-xl bg-orange-50 text-slate-800 text-left transition-all shadow-xs"
              >
                <strong className="block text-orange-950">Family Member (By ID)</strong>
                <span className="text-[10px] text-orange-700 font-mono font-bold">KS-VIS-000101-02</span>
              </button>
              <button
                type="button"
                onClick={() => setDemoAccount('9811223399', 'Visitor@12345')}
                className="p-2 border border-slate-200 hover:border-orange-500 rounded-xl bg-orange-50/50 text-slate-800 text-left transition-all"
              >
                <strong className="block text-orange-950">Family Member (By Phone)</strong>
                <span className="text-[10px] text-slate-500 font-mono">9811223399 (Sunita)</span>
              </button>
              <button
                type="button"
                onClick={() => setDemoAccount('9876543220', 'Officer@12345')}
                className="p-2 border border-slate-200 hover:border-orange-500 rounded-xl bg-slate-50 text-slate-800 text-left transition-all"
              >
                <strong className="block text-slate-900">Security Officer</strong>
                <span className="text-[10px] text-slate-500 font-mono">9876543220 (SI Vikram)</span>
              </button>
              <button
                type="button"
                onClick={() => setDemoAccount('9876543211', 'Officer@12345')}
                className="p-2 border border-slate-200 hover:border-orange-500 rounded-xl bg-slate-50 text-slate-800 text-left transition-all"
              >
                <strong className="block text-slate-900">Dept Admin</strong>
                <span className="text-[10px] text-slate-500 font-mono">9876543211 (Rajesh)</span>
              </button>
              <button
                type="button"
                onClick={() => setDemoAccount('9876543210', 'Admin@12345')}
                className="p-2 border border-slate-200 hover:border-orange-500 rounded-xl bg-slate-50 text-slate-800 text-left transition-all"
              >
                <strong className="block text-slate-900">Super Admin</strong>
                <span className="text-[10px] text-slate-500 font-mono">9876543210</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Link */}
        <div className="text-center text-xs text-slate-500 mt-4">
          First time here with your family?{' '}
          <Link to="/register-family" className="font-extrabold text-orange-600 hover:underline">
            Register for Family Super ID &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};
