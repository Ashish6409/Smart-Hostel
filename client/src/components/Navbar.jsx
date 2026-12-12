import React from 'react';
import {
  Building2,
  ShieldCheck,
  UserCheck,
  Wrench,
  KeyRound,
  LogOut
} from 'lucide-react';

export default function Navbar({ currentUser, onSwitchRole, onLogout }) {
  const roles = [
    { id: 'STUDENT', label: 'Student', name: 'Rahul (A-104)', icon: UserCheck },
    { id: 'WARDEN', label: 'Warden', name: 'Dr. Arthur Vance', icon: Building2 },
    { id: 'SECURITY', label: 'Guard', name: 'Ramesh Singh', icon: ShieldCheck },
    { id: 'STAFF', label: 'Technician', name: 'Suresh (HVAC/Elec)', icon: Wrench }
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#0f1012] border-b border-[#ededed]/[0.08]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#191b1f] border border-[#ededed]/[0.08] flex items-center justify-center">
              <KeyRound className="w-4 h-4 text-[#e5a93c]" strokeWidth={1.5} />
            </div>
            <div>
              <span className="font-medium text-sm tracking-tight text-[#ededed]">
                SmartHostel
              </span>
              <p className="text-xs text-[#7e8088]">Campus housing & operations</p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1 bg-[#141518] p-1 rounded-lg border border-[#ededed]/[0.08]">
            <span className="text-xs text-[#7e8088] px-2">Role</span>
            {roles.map((r) => {
              const Icon = r.icon;
              const isActive =
                currentUser?.role === r.id ||
                (r.id === 'WARDEN' && currentUser?.role === 'ADMIN');
              return (
                <button
                  key={r.id}
                  onClick={() => onSwitchRole(r.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-[#22252a] text-[#ededed]'
                      : 'text-[#7e8088] hover:text-[#ededed]'
                  }`}
                  title={`Switch to ${r.name}`}
                >
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-medium text-[#ededed]">{currentUser?.name || 'Guest'}</p>
              <p className="text-xs text-[#7e8088] font-mono tabular-nums">
                {currentUser?.role}
                {currentUser?.roomNumber ? ` · Room ${currentUser.roomNumber}` : ''}
              </p>
            </div>

            <div className="w-8 h-8 rounded-md bg-[#22252a] border border-[#ededed]/[0.08] flex items-center justify-center font-medium text-xs text-[#ededed]">
              {currentUser?.name ? currentUser.name.charAt(0) : 'U'}
            </div>

            <button
              onClick={onLogout}
              className="p-2 rounded-lg text-[#7e8088] hover:text-[#ededed] hover:bg-[#191b1f] transition-colors duration-150 cursor-pointer"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
