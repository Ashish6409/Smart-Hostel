import React, { useState, useEffect } from 'react';
import {
  Building2,
  KeyRound,
  Lock,
  AtSign,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Wrench,
  UserCheck,
  AlertCircle,
  SlidersHorizontal,
  QrCode,
  BedDouble,
  Utensils
} from 'lucide-react';
import campusShowcase from '../assets/campus_showcase.jpg';
import api from '../services/api';

const PLATFORM_FEATURES = [
  {
    id: 'rooms',
    title: 'Room & Roommate Matching',
    summary:
      'Matches incoming students by study schedule, sleep timing, and cleanliness preferences across hostel blocks.',
    icon: BedDouble,
    tag: 'Allocation'
  },
  {
    id: 'security',
    title: 'Digital Gate & QR Passes',
    summary:
      'Issue outing and guest passes in seconds with webcam QR verification and automatic curfew tracking.',
    icon: QrCode,
    tag: 'Gate Security'
  },
  {
    id: 'mess',
    title: 'Mess Turnout & Leave Sync',
    summary:
      'Adjusts daily kitchen preparation counts automatically from approved student leave requests.',
    icon: Utensils,
    tag: 'Dining Hall'
  },
  {
    id: 'ops',
    title: 'Maintenance & Fee Ledger',
    summary:
      'Routes repair requests to technicians, flags recurring faults, and handles semester fee receipts.',
    icon: Wrench,
    tag: 'Operations'
  }
];

export default function LoginView({ onLoginSuccess }) {
  const [mode, setMode] = useState('login');

  const [email, setEmail] = useState(() => {
    return localStorage.getItem('smart_hostel_saved_email') || 'rahul.sharma@hostel.edu';
  });
  const [password, setPassword] = useState('hostel123');
  const [rememberEmail, setRememberEmail] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('hostel123');
  const [regRoll, setRegRoll] = useState('');
  const [regPreferences, setRegPreferences] = useState({
    studySchedule: 'NIGHT_OWL',
    sleepTime: '01:30',
    cleanlinessLevel: 4,
    noiseTolerance: 'MODERATE',
    acPreference: true,
    preferredFloor: 1
  });

  useEffect(() => {
    if (rememberEmail && email.trim()) {
      localStorage.setItem('smart_hostel_saved_email', email.trim());
    } else if (!rememberEmail) {
      localStorage.removeItem('smart_hostel_saved_email');
    }
  }, [rememberEmail, email]);

  const demoAccounts = [
    {
      role: 'Student',
      name: 'Rahul Sharma',
      meta: 'Resident',
      email: 'rahul.sharma@hostel.edu',
      icon: UserCheck
    },
    {
      role: 'Warden',
      name: 'Dr. Arthur Vance',
      meta: 'Admin',
      email: 'admin@hostel.edu',
      icon: Building2
    },
    {
      role: 'Security',
      name: 'Ramesh Singh',
      meta: 'Main Gate',
      email: 'guard.ramesh@hostel.edu',
      icon: ShieldCheck
    },
    {
      role: 'Technician',
      name: 'Suresh Kumar',
      meta: 'Facilities',
      email: 'tech.suresh@hostel.edu',
      icon: Wrench
    }
  ];

  const getDetailedError = (err, fallback) => {
    if (err.response?.data?.error) return err.response.data.error;
    if (err.message === 'Network Error' || !err.response) {
      return 'Unable to reach backend API. Verify the server is running on port 5000.';
    }
    return fallback;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', {
        email: email.trim(),
        password
      });
      localStorage.setItem('smart_hostel_token', res.data.token);
      onLoginSuccess(res.data.user);
    } catch (err) {
      setErrorMsg(getDetailedError(err, 'Authentication failed. Check your credentials.'));
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (accEmail) => {
    setEmail(accEmail);
    setPassword('hostel123');
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', {
        email: accEmail,
        password: 'hostel123'
      });
      localStorage.setItem('smart_hostel_token', res.data.token);
      onLoginSuccess(res.data.user);
    } catch (err) {
      setErrorMsg(getDetailedError(err, 'Failed to sign in with demo account.'));
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!regName || !regEmail) {
      setErrorMsg('Enter your full name and hostel email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/register', {
        name: regName,
        email: regEmail.trim(),
        password: regPassword || 'hostel123',
        rollNumber: regRoll || `CS24B0${Math.floor(10 + Math.random() * 90)}`,
        preferences: regPreferences
      });
      localStorage.setItem('smart_hostel_token', res.data.token);
      onLoginSuccess(res.data.user);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-white text-[#111827] grid grid-cols-1 lg:grid-cols-12 overflow-x-hidden">
      {/* LEFT COLUMN: AUTHENTICATION PANEL */}
      <div className="lg:col-span-5 bg-white flex flex-col justify-between p-5 sm:p-10 xl:px-14 lg:min-h-screen">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#eff6ff] border border-[#1d4ed8]/15 flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4 text-[#1d4ed8]" strokeWidth={1.5} />
            </div>
            <span className="text-base font-semibold tracking-tight text-[#111827]">
              SmartHostel
            </span>
          </div>
          <span className="text-xs font-mono text-[#6b7280]">Spring 2026</span>
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-6 sm:py-8 space-y-5 sm:space-y-6">
          <div>
            <h1 className="text-2xl sm:text-[28px] font-semibold text-[#111827] tracking-tight leading-tight">
              {mode === 'login' ? 'Sign in to campus portal' : 'Register student account'}
            </h1>
            <p className="mt-1.5 text-sm text-[#6b7280]">
              {mode === 'login'
                ? 'Access your room allotment, gate QR passes, and hostel ledger'
                : 'Submit your preferences for automated roommate matching'}
            </p>
          </div>

          <div className="flex items-center p-1 bg-[#f3f4f6] border border-[#111827]/[0.06] rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`w-1/2 py-2 text-xs font-medium rounded-lg transition-colors duration-150 cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#111827] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[#6b7280] hover:text-[#111827]'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
              className={`w-1/2 py-2 text-xs font-medium rounded-lg transition-colors duration-150 cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-[#111827] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[#6b7280] hover:text-[#111827]'
              }`}
            >
              Sign up
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-[#fef2f2] border border-[#dc2626]/20 text-[#dc2626] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              <span>{errorMsg}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1.5">
                  Email address
                </label>
                <div className="flex items-center bg-white border border-[#d1d5db] focus-within:border-[#1d4ed8] focus-within:ring-2 focus-within:ring-[#1d4ed8]/15 rounded-xl overflow-hidden transition-colors duration-150">
                  <div className="w-11 h-11 flex items-center justify-center border-r border-[#e5e7eb] text-[#6b7280] shrink-0">
                    <AtSign className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rahul.sharma@hostel.edu"
                    className="flex-1 min-w-0 bg-transparent px-3.5 py-2.5 text-base sm:text-sm text-[#111827] placeholder-[#9ca3af] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1.5">
                  Password
                </label>
                <div className="flex items-center bg-white border border-[#d1d5db] focus-within:border-[#1d4ed8] focus-within:ring-2 focus-within:ring-[#1d4ed8]/15 rounded-xl overflow-hidden transition-colors duration-150">
                  <div className="w-11 h-11 flex items-center justify-center border-r border-[#e5e7eb] text-[#6b7280] shrink-0">
                    <Lock className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="flex-1 min-w-0 bg-transparent px-3.5 py-2.5 text-base sm:text-sm text-[#111827] placeholder-[#9ca3af] focus:outline-none font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="px-3.5 h-11 flex items-center justify-center text-[#6b7280] hover:text-[#111827] transition-colors duration-150 cursor-pointer shrink-0"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                    ) : (
                      <Eye className="w-4 h-4" strokeWidth={1.5} />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
                <label className="flex items-center gap-2 text-[#4b5563] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberEmail}
                    onChange={(e) => setRememberEmail(e.target.checked)}
                    className="rounded accent-[#1d4ed8] w-3.5 h-3.5 cursor-pointer"
                  />
                  <span>Remember email</span>
                </label>
                <span className="text-[#6b7280]">
                  Demo key <span className="font-mono font-medium text-[#1d4ed8]">hostel123</span>
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-50 text-white font-medium text-sm rounded-xl transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{loading ? 'Signing in' : 'Continue'}</span>
                {!loading && <ArrowRight className="w-4 h-4" strokeWidth={1.5} />}
              </button>

              <div className="pt-5 border-t border-[#e5e7eb]">
                <p className="text-xs text-[#6b7280] mb-2.5">One-click demo access</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {demoAccounts.map((acc) => {
                    const Icon = acc.icon;
                    return (
                      <button
                        key={acc.email}
                        type="button"
                        onClick={() => handleQuickLogin(acc.email)}
                        className="p-3 rounded-xl bg-[#f8fafc] hover:bg-[#eff6ff] border border-[#e5e7eb] hover:border-[#1d4ed8]/30 text-left transition-colors duration-150 group cursor-pointer min-w-0"
                      >
                        <div className="flex items-center justify-between gap-1.5 min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <Icon
                              className="w-3.5 h-3.5 text-[#6b7280] group-hover:text-[#1d4ed8] shrink-0 transition-colors duration-150"
                              strokeWidth={1.5}
                            />
                            <span className="font-medium text-xs text-[#111827] truncate">
                              {acc.role}
                            </span>
                          </div>
                          <span className="hidden sm:inline text-xs font-mono text-[#6b7280] shrink-0">
                            {acc.meta}
                          </span>
                        </div>
                        <p className="text-xs text-[#6b7280] truncate mt-1">{acc.name}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1">
                    Full name
                  </label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Vikram Singh"
                    className="w-full bg-white border border-[#d1d5db] focus:border-[#1d4ed8] rounded-lg px-3 py-2 text-base sm:text-sm text-[#111827] placeholder-[#9ca3af] focus:outline-none transition-colors duration-150"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1">
                    Roll number
                  </label>
                  <input
                    type="text"
                    value={regRoll}
                    onChange={(e) => setRegRoll(e.target.value)}
                    placeholder="CS24B099"
                    className="w-full bg-white border border-[#d1d5db] focus:border-[#1d4ed8] rounded-lg px-3 py-2 text-base sm:text-sm text-[#111827] font-mono placeholder-[#9ca3af] focus:outline-none transition-colors duration-150"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1">
                    Email address
                  </label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="vikram@hostel.edu"
                    className="w-full bg-white border border-[#d1d5db] focus:border-[#1d4ed8] rounded-lg px-3 py-2 text-base sm:text-sm text-[#111827] placeholder-[#9ca3af] focus:outline-none transition-colors duration-150"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full bg-white border border-[#d1d5db] focus:border-[#1d4ed8] rounded-lg px-3 py-2 text-base sm:text-sm text-[#111827] font-mono focus:outline-none transition-colors duration-150"
                    placeholder="hostel123"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#e5e7eb] space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#111827]">
                  <SlidersHorizontal className="w-4 h-4 text-[#1d4ed8]" strokeWidth={1.5} />
                  <span>Roommate preferences</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#6b7280] mb-1">Study schedule</label>
                    <select
                      value={regPreferences.studySchedule}
                      onChange={(e) =>
                        setRegPreferences({ ...regPreferences, studySchedule: e.target.value })
                      }
                      className="w-full bg-white border border-[#d1d5db] rounded-lg px-2.5 py-2 text-base sm:text-xs text-[#111827] focus:outline-none focus:border-[#1d4ed8]"
                    >
                      <option value="NIGHT_OWL">Night Owl</option>
                      <option value="EARLY_BIRD">Early Bird</option>
                      <option value="FLEXIBLE">Flexible</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[#6b7280] mb-1">Bedtime</label>
                    <select
                      value={regPreferences.sleepTime}
                      onChange={(e) =>
                        setRegPreferences({ ...regPreferences, sleepTime: e.target.value })
                      }
                      className="w-full bg-white border border-[#d1d5db] rounded-lg px-2.5 py-2 text-base sm:text-xs text-[#111827] font-mono focus:outline-none focus:border-[#1d4ed8]"
                    >
                      <option value="22:00">10:00 PM</option>
                      <option value="23:30">11:30 PM</option>
                      <option value="01:30">01:30 AM</option>
                      <option value="02:30">02:30 AM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-[#4b5563] mb-1">
                    <span>Cleanliness preference</span>
                    <span className="font-mono tabular-nums font-medium text-[#1d4ed8]">
                      {regPreferences.cleanlinessLevel} / 5
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={regPreferences.cleanlinessLevel}
                    onChange={(e) =>
                      setRegPreferences({
                        ...regPreferences,
                        cleanlinessLevel: parseInt(e.target.value, 10)
                      })
                    }
                    className="w-full accent-[#1d4ed8] cursor-pointer"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-[#4b5563] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={regPreferences.acPreference}
                    onChange={(e) =>
                      setRegPreferences({ ...regPreferences, acPreference: e.target.checked })
                    }
                    className="rounded accent-[#1d4ed8] w-4 h-4 cursor-pointer"
                  />
                  <span>Requires AC room</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-50 text-white font-medium text-sm rounded-xl transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{loading ? 'Creating account' : 'Create account'}</span>
                {!loading && <ArrowRight className="w-4 h-4" strokeWidth={1.5} />}
              </button>
            </form>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-[#6b7280] pt-4 border-t border-[#f3f4f6]">
          <span>North Quad Housing Office</span>
          <span className="font-mono">Blocks A · B · C</span>
        </div>
      </div>

      {/* RIGHT COLUMN: CAMPUS ARCHITECTURAL SHOWCASE & FEATURES */}
      <div className="flex lg:col-span-7 bg-[#edf3fa] border-t lg:border-t-0 lg:border-l border-[#111827]/[0.06] p-6 sm:p-10 xl:p-14 flex-col justify-between gap-6 lg:min-h-screen">
        {/* Top Copy */}
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-[#111827] tracking-tight">
            One platform for campus residence life
          </h2>
          <p className="text-sm text-[#4b5563] mt-1 max-w-xl">
            Manage room allotments, contactless gate passes, daily dining demand, and maintenance
            requests across all hostel blocks.
          </p>
        </div>

        {/* Center Architectural Campus Visual */}
        <div className="my-auto py-2 sm:py-4 flex items-center justify-center">
          <img
            src={campusShowcase}
            alt="Modern university residential hostel building surrounding a sunlit landscaped courtyard quad"
            className="w-full max-w-2xl h-auto object-contain select-none"
            style={{
              WebkitMaskImage: 'radial-gradient(closest-side, #000 76%, transparent 100%)',
              maskImage: 'radial-gradient(closest-side, #000 76%, transparent 100%)'
            }}
          />
        </div>

        {/* Bottom Features Grid */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {PLATFORM_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.id}
                  className="p-4 rounded-xl bg-white border border-[#111827]/[0.07] shadow-[0_2px_8px_rgba(17,24,39,0.03)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#eff6ff] border border-[#1d4ed8]/15 flex items-center justify-center text-[#1d4ed8] shrink-0">
                      <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </div>
                    <span className="text-xs font-mono text-[#6b7280]">{feat.tag}</span>
                  </div>
                  <h3 className="text-xs font-semibold text-[#111827] mt-3">{feat.title}</h3>
                  <p className="text-xs text-[#6b7280] mt-1 leading-relaxed">{feat.summary}</p>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#111827]/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-[#4b5563]">
            <span>Built for Students · Wardens · Gate Guards · Maintenance Staff</span>
            <span className="font-mono text-[#6b7280]">Blocks A–C</span>
          </div>
        </div>
      </div>
    </div>
  );
}
