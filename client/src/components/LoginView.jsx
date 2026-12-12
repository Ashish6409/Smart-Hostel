import React, { useState } from 'react';
import {
  Building2,
  KeyRound,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Wrench,
  UserCheck,
  AlertCircle,
  SlidersHorizontal
} from 'lucide-react';
import api from '../services/api';

export default function LoginView({ onLoginSuccess }) {
  const [mode, setMode] = useState('login');

  const [email, setEmail] = useState('rahul.sharma@hostel.edu');
  const [password, setPassword] = useState('hostel123');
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

  const demoAccounts = [
    {
      role: 'Student',
      name: 'Rahul Sharma',
      email: 'rahul.sharma@hostel.edu',
      desc: 'Room A-104',
      icon: UserCheck
    },
    {
      role: 'Warden',
      name: 'Dr. Arthur Vance',
      email: 'admin@hostel.edu',
      desc: 'Operations & rooms',
      icon: Building2
    },
    {
      role: 'Security Guard',
      name: 'Ramesh Singh',
      email: 'guard.ramesh@hostel.edu',
      desc: 'Main gate terminal',
      icon: ShieldCheck
    },
    {
      role: 'Technician',
      name: 'Suresh Kumar',
      email: 'tech.suresh@hostel.edu',
      desc: 'HVAC & electrical',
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
    <div className="min-h-screen bg-[#141518] text-[#ededed] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#191b1f] border border-[#ededed]/[0.08] mb-4">
          <KeyRound className="w-5 h-5 text-[#e5a93c]" strokeWidth={1.5} />
        </div>
        <h1 className="text-2xl font-medium text-[#ededed] tracking-tight">SmartHostel</h1>
        <p className="mt-1.5 text-sm text-[#a1a1a6]">
          Campus housing, gate passes, and facility operations
        </p>

        <div className="mt-6 flex items-center p-1 bg-[#0f1012] border border-[#ededed]/[0.08] rounded-lg max-w-xs mx-auto">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
            className={`w-1/2 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 cursor-pointer ${
              mode === 'login'
                ? 'bg-[#22252a] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                : 'text-[#7e8088] hover:text-[#ededed]'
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
            className={`w-1/2 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 cursor-pointer ${
              mode === 'register'
                ? 'bg-[#22252a] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                : 'text-[#7e8088] hover:text-[#ededed]'
            }`}
          >
            Student registration
          </button>
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-[#191b1f] py-6 px-6 border border-[#ededed]/[0.08] rounded-2xl space-y-6">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-[#e5484d]/10 border border-[#e5484d]/25 text-[#e5484d] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              <span>{errorMsg}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                  Hostel email
                </label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-[#7e8088] absolute left-3 top-1/2 -translate-y-1/2"
                    strokeWidth={1.5}
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rahul.sharma@hostel.edu"
                    className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg pl-9 pr-3 py-2 text-sm text-[#ededed] placeholder-[#7e8088] focus:outline-none transition-colors duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-[#7e8088] absolute left-3 top-1/2 -translate-y-1/2"
                    strokeWidth={1.5}
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg pl-9 pr-9 py-2 text-sm text-[#ededed] placeholder-[#7e8088] focus:outline-none transition-colors duration-150 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7e8088] hover:text-[#ededed] transition-colors duration-150 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                    ) : (
                      <Eye className="w-4 h-4" strokeWidth={1.5} />
                    )}
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-[#7e8088]">
                  Demo password <span className="font-mono text-[#a1a1a6]">hostel123</span>
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-10 bg-[#ededed] hover:bg-white disabled:opacity-50 text-[#141518] font-medium text-sm rounded-lg transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{loading ? 'Signing in' : 'Sign in'}</span>
                {!loading && <ArrowRight className="w-4 h-4" strokeWidth={1.5} />}
              </button>

              <div className="pt-5 border-t border-[#ededed]/[0.08]">
                <p className="text-xs text-[#7e8088] mb-3">Demo accounts</p>

                <div className="grid grid-cols-2 gap-2">
                  {demoAccounts.map((acc) => {
                    const Icon = acc.icon;
                    return (
                      <button
                        key={acc.email}
                        type="button"
                        onClick={() => handleQuickLogin(acc.email)}
                        className="p-3 rounded-lg bg-[#141518] hover:bg-[#22252a] border border-[#ededed]/[0.08] text-left transition-colors duration-150 group cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <Icon
                            className="w-4 h-4 text-[#7e8088] group-hover:text-[#e5a93c] shrink-0 transition-colors duration-150"
                            strokeWidth={1.5}
                          />
                          <span className="font-medium text-xs text-[#ededed] truncate">
                            {acc.role}
                          </span>
                        </div>
                        <p className="text-xs text-[#a1a1a6] truncate mt-1">{acc.name}</p>
                        <p className="text-xs text-[#7e8088] truncate">{acc.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                    Full name
                  </label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Vikram Singh"
                    className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg px-3 py-2 text-sm text-[#ededed] placeholder-[#7e8088] focus:outline-none transition-colors duration-150"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                    Roll number
                  </label>
                  <input
                    type="text"
                    value={regRoll}
                    onChange={(e) => setRegRoll(e.target.value)}
                    placeholder="CS24B099"
                    className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg px-3 py-2 text-sm text-[#ededed] font-mono placeholder-[#7e8088] focus:outline-none transition-colors duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="vikram.singh@hostel.edu"
                  className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg px-3 py-2 text-sm text-[#ededed] placeholder-[#7e8088] focus:outline-none transition-colors duration-150"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#a1a1a6] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg px-3 py-2 text-sm text-[#ededed] font-mono focus:outline-none transition-colors duration-150"
                  placeholder="hostel123"
                />
              </div>

              <div className="pt-4 border-t border-[#ededed]/[0.08] space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#ededed]">
                  <SlidersHorizontal className="w-4 h-4 text-[#e5a93c]" strokeWidth={1.5} />
                  <span>Roommate matching profile</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#7e8088] mb-1">Study schedule</label>
                    <select
                      value={regPreferences.studySchedule}
                      onChange={(e) =>
                        setRegPreferences({ ...regPreferences, studySchedule: e.target.value })
                      }
                      className="w-full bg-[#141518] border border-[#ededed]/[0.08] rounded-lg px-2.5 py-2 text-xs text-[#ededed] focus:outline-none focus:border-[#d99b26]"
                    >
                      <option value="NIGHT_OWL">Night Owl</option>
                      <option value="EARLY_BIRD">Early Bird</option>
                      <option value="FLEXIBLE">Flexible</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[#7e8088] mb-1">Bedtime</label>
                    <select
                      value={regPreferences.sleepTime}
                      onChange={(e) =>
                        setRegPreferences({ ...regPreferences, sleepTime: e.target.value })
                      }
                      className="w-full bg-[#141518] border border-[#ededed]/[0.08] rounded-lg px-2.5 py-2 text-xs text-[#ededed] font-mono focus:outline-none focus:border-[#d99b26]"
                    >
                      <option value="22:00">10:00 PM</option>
                      <option value="23:30">11:30 PM</option>
                      <option value="01:30">01:30 AM</option>
                      <option value="02:30">02:30 AM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-[#a1a1a6] mb-1">
                    <span>Cleanliness preference</span>
                    <span className="font-mono tabular-nums text-[#e5a93c]">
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
                    className="w-full accent-[#d99b26] cursor-pointer"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-[#a1a1a6] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={regPreferences.acPreference}
                    onChange={(e) =>
                      setRegPreferences({ ...regPreferences, acPreference: e.target.checked })
                    }
                    className="rounded accent-[#d99b26] w-4 h-4 cursor-pointer"
                  />
                  <span>Requires AC room</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-10 bg-[#ededed] hover:bg-white disabled:opacity-50 text-[#141518] font-medium text-sm rounded-lg transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{loading ? 'Creating account' : 'Create account & match room'}</span>
                {!loading && <ArrowRight className="w-4 h-4" strokeWidth={1.5} />}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
