import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  BedDouble,
  Hash,
  SlidersHorizontal,
  Save,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';

export default function ProfileEditModal({ currentUser, isOpen, onClose, onProfileUpdated }) {
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [roomNumber, setRoomNumber] = useState(currentUser?.roomNumber || '');
  const [rollNumber, setRollNumber] = useState(currentUser?.rollNumber || '');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [studySchedule, setStudySchedule] = useState(
    currentUser?.preference?.studySchedule || 'FLEXIBLE'
  );
  const [sleepTime, setSleepTime] = useState(currentUser?.preference?.sleepTime || '23:00');
  const [cleanlinessLevel, setCleanlinessLevel] = useState(
    currentUser?.preference?.cleanlinessLevel || 4
  );
  const [noiseTolerance, setNoiseTolerance] = useState(
    currentUser?.preference?.noiseTolerance || 'MODERATE'
  );
  const [acPreference, setAcPreference] = useState(
    Boolean(currentUser?.preference?.acPreference)
  );

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await api.put('/auth/profile', {
        name,
        phone,
        roomNumber,
        rollNumber,
        preferences: {
          studySchedule,
          sleepTime,
          cleanlinessLevel: parseInt(cleanlinessLevel, 10),
          noiseTolerance,
          acPreference
        }
      });

      if (res.data.token) {
        localStorage.setItem('smart_hostel_token', res.data.token);
      }

      setSuccessMsg('Profile saved');
      if (onProfileUpdated) {
        onProfileUpdated(res.data.user);
      }

      setTimeout(() => {
        onClose();
      }, 900);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setPhone(currentUser.phone || '');
      setRoomNumber(currentUser.roomNumber || '');
      setRollNumber(currentUser.rollNumber || '');
      setStudySchedule(currentUser.preference?.studySchedule || 'FLEXIBLE');
      setSleepTime(currentUser.preference?.sleepTime || '23:00');
      setCleanlinessLevel(currentUser.preference?.cleanlinessLevel || 4);
      setNoiseTolerance(currentUser.preference?.noiseTolerance || 'MODERATE');
      setAcPreference(Boolean(currentUser.preference?.acPreference));
    }
  }, [currentUser, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="relative w-full max-w-lg bg-[#191b1f] border border-[#ededed]/[0.1] rounded-2xl overflow-hidden flex flex-col max-h-[90vh] animate-enter">
        <div className="p-5 border-b border-[#ededed]/[0.08] flex items-center justify-between bg-[#141518]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#22252a] border border-[#ededed]/[0.08] flex items-center justify-center text-[#a1a1a6]">
              <User className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-medium text-[#ededed]">Edit profile</h2>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#22252a] text-[#a1a1a6] border border-[#ededed]/[0.08]">
                  {currentUser?.role}
                </span>
              </div>
              <p className="text-xs text-[#7e8088]">Personal details and room preferences</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#7e8088] hover:text-[#ededed] hover:bg-[#22252a] transition-colors duration-150 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-5 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-[#e5484d]/10 border border-[#e5484d]/25 text-[#e5484d] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-lg bg-[#4cc38a]/10 border border-[#4cc38a]/25 text-[#4cc38a] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-xs font-medium text-[#a1a1a6]">Basic information</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#7e8088] mb-1">Full name</label>
                <div className="relative">
                  <User
                    className="w-4 h-4 text-[#7e8088] absolute left-3 top-1/2 -translate-y-1/2"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg pl-9 pr-3 py-2 text-sm text-[#ededed] focus:outline-none transition-colors duration-150"
                    placeholder="Full name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#7e8088] mb-1">Email</label>
                <div className="relative">
                  <Mail
                    className="w-4 h-4 text-[#7e8088] absolute left-3 top-1/2 -translate-y-1/2"
                    strokeWidth={1.5}
                  />
                  <input
                    type="email"
                    disabled
                    value={currentUser?.email || ''}
                    className="w-full bg-[#22252a]/50 border border-[#ededed]/[0.06] text-[#7e8088] rounded-lg pl-9 pr-3 py-2 cursor-not-allowed font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#7e8088] mb-1">Phone number</label>
                <div className="relative">
                  <Phone
                    className="w-4 h-4 text-[#7e8088] absolute left-3 top-1/2 -translate-y-1/2"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg pl-9 pr-3 py-2 text-sm text-[#ededed] focus:outline-none font-mono tabular-nums transition-colors duration-150"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#7e8088] mb-1">Room number</label>
                <div className="relative">
                  <BedDouble
                    className="w-4 h-4 text-[#7e8088] absolute left-3 top-1/2 -translate-y-1/2"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    placeholder="A-104"
                    className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg pl-9 pr-3 py-2 text-sm text-[#ededed] focus:outline-none font-mono transition-colors duration-150"
                  />
                </div>
              </div>

              {currentUser?.role === 'STUDENT' && (
                <div className="sm:col-span-2">
                  <label className="block text-[#7e8088] mb-1">Roll number</label>
                  <div className="relative">
                    <Hash
                      className="w-4 h-4 text-[#7e8088] absolute left-3 top-1/2 -translate-y-1/2"
                      strokeWidth={1.5}
                    />
                    <input
                      type="text"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      placeholder="CS23B042"
                      className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg pl-9 pr-3 py-2 text-sm text-[#ededed] focus:outline-none font-mono transition-colors duration-150"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {currentUser?.role === 'STUDENT' && (
            <div className="pt-4 border-t border-[#ededed]/[0.08] space-y-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#a1a1a6]">
                <SlidersHorizontal className="w-4 h-4 text-[#e5a93c]" strokeWidth={1.5} />
                <span>Roommate preferences</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#7e8088] mb-1">Study schedule</label>
                  <select
                    value={studySchedule}
                    onChange={(e) => setStudySchedule(e.target.value)}
                    className="w-full bg-[#141518] border border-[#ededed]/[0.08] rounded-lg px-3 py-2 text-[#ededed] focus:outline-none focus:border-[#d99b26]"
                  >
                    <option value="NIGHT_OWL">Night Owl</option>
                    <option value="EARLY_BIRD">Early Bird</option>
                    <option value="FLEXIBLE">Flexible</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#7e8088] mb-1">Bedtime</label>
                  <select
                    value={sleepTime}
                    onChange={(e) => setSleepTime(e.target.value)}
                    className="w-full bg-[#141518] border border-[#ededed]/[0.08] rounded-lg px-3 py-2 text-[#ededed] focus:outline-none focus:border-[#d99b26] font-mono"
                  >
                    <option value="22:00">10:00 PM</option>
                    <option value="23:30">11:30 PM</option>
                    <option value="01:30">01:30 AM</option>
                    <option value="02:30">02:30 AM</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#7e8088] mb-1">Noise tolerance</label>
                  <select
                    value={noiseTolerance}
                    onChange={(e) => setNoiseTolerance(e.target.value)}
                    className="w-full bg-[#141518] border border-[#ededed]/[0.08] rounded-lg px-3 py-2 text-[#ededed] focus:outline-none focus:border-[#d99b26]"
                  >
                    <option value="QUIET">Quiet</option>
                    <option value="MODERATE">Moderate</option>
                    <option value="SOCIAL">Social</option>
                  </select>
                </div>

                <div>
                  <div className="flex justify-between text-[#a1a1a6] mb-1">
                    <span>Cleanliness</span>
                    <span className="font-mono tabular-nums text-[#e5a93c]">
                      {cleanlinessLevel} / 5
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={cleanlinessLevel}
                    onChange={(e) => setCleanlinessLevel(e.target.value)}
                    className="w-full accent-[#d99b26] cursor-pointer mt-1.5"
                  />
                </div>

                <div className="sm:col-span-2 pt-1">
                  <label className="flex items-center gap-2 text-[#a1a1a6] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acPreference}
                      onChange={(e) => setAcPreference(e.target.checked)}
                      className="rounded accent-[#d99b26] w-4 h-4 cursor-pointer"
                    />
                    <span>Requires air-conditioned room</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[#ededed]/[0.08] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#22252a] font-medium transition-colors duration-150 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-[#ededed] hover:bg-white text-[#141518] font-medium flex items-center gap-2 transition-colors duration-150 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" strokeWidth={1.5} />
              <span>{loading ? 'Saving' : 'Save profile'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
