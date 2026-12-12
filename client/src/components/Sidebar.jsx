import React, { useState } from 'react';
import {
  Building2,
  KeyRound,
  LayoutDashboard,
  BedDouble,
  AlertTriangle,
  Utensils,
  ShieldCheck,
  CreditCard,
  Wrench,
  LogOut,
  ChevronDown,
  Home,
  QrCode,
  Activity,
  X
} from 'lucide-react';

export default function Sidebar({
  currentUser,
  activeTab,
  onSelectTab,
  onSwitchRole,
  onLogout,
  onOpenProfile = () => {},
  mobileOpen = false,
  onCloseMobile = () => {}
}) {
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const demoRoles = [
    { id: 'STUDENT', label: 'Student', name: 'Rahul Sharma', sub: 'Room A-104', icon: Home },
    { id: 'WARDEN', label: 'Warden / Admin', name: 'Dr. Arthur Vance', sub: 'Chief Warden', icon: Building2 },
    { id: 'SECURITY', label: 'Security Guard', name: 'Ramesh Singh', sub: 'Main Gate', icon: ShieldCheck },
    { id: 'STAFF', label: 'Technician', name: 'Suresh Kumar', sub: 'HVAC & Electrical', icon: Wrench }
  ];

  const getNavItems = () => {
    const role = currentUser?.role;

    if (role === 'STUDENT') {
      return [
        { id: 'student-hub', label: 'My Hub', icon: Home },
        { id: 'rooms', label: 'Room Allotment', icon: BedDouble },
        { id: 'complaints', label: 'Report Issue', icon: AlertTriangle },
        { id: 'mess', label: 'Mess & Leave Pass', icon: Utensils },
        { id: 'security', label: 'Visitor QR Pass', icon: QrCode },
        { id: 'fees', label: 'Hostel Fees', icon: CreditCard }
      ];
    }

    if (role === 'SECURITY') {
      return [
        { id: 'security', label: 'Gate Scanner & QR', icon: ShieldCheck, badge: 'Live' }
      ];
    }

    if (role === 'STAFF') {
      return [
        { id: 'staff-hub', label: 'My Work Orders', icon: Wrench },
        { id: 'maintenance', label: 'Predictive Alerts', icon: Activity }
      ];
    }

    return [
      { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
      { id: 'rooms', label: 'Room Allocation', icon: BedDouble },
      { id: 'maintenance', label: 'Predictive Maintenance', icon: Activity },
      { id: 'complaints', label: 'Complaint Management', icon: AlertTriangle },
      { id: 'mess', label: 'Mess Demand Forecast', icon: Utensils },
      { id: 'security', label: 'Gate Security & QR', icon: ShieldCheck },
      { id: 'fees', label: 'Fee Invoicing Ledger', icon: CreditCard }
    ];
  };

  const navItems = getNavItems();

  const workspaceLabel =
    currentUser?.role === 'STUDENT'
      ? 'Student Portal'
      : currentUser?.role === 'SECURITY'
        ? 'Gate Security'
        : currentUser?.role === 'STAFF'
          ? 'Facility Maintenance'
          : 'Warden Operations';

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 z-40 md:hidden transition-opacity duration-150"
        />
      )}

      <aside
        className={`fixed md:sticky top-0 left-0 z-50 md:z-30 h-screen w-64 bg-[#0f1012] border-r border-[#ededed]/[0.08] flex flex-col shrink-0 transition-transform duration-200 ease-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-4 border-b border-[#ededed]/[0.08]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#191b1f] border border-[#ededed]/[0.08] flex items-center justify-center shrink-0">
                <KeyRound className="w-4 h-4 text-[#e5a93c]" strokeWidth={1.5} />
              </div>
              <div>
                <span className="font-medium text-base tracking-tight text-[#ededed] block leading-tight">
                  SmartHostel
                </span>
                <p className="text-xs text-[#7e8088] leading-tight mt-0.5">Campus housing ledger</p>
              </div>
            </div>

            <button
              onClick={onCloseMobile}
              className="md:hidden p-1.5 rounded-lg text-[#7e8088] hover:text-[#ededed] hover:bg-[#191b1f] transition-colors duration-150 cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="mt-4 relative">
            <button
              onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
              className="w-full px-3 py-2 bg-[#141518] hover:bg-[#191b1f] border border-[#ededed]/[0.08] rounded-lg flex items-center justify-between text-left transition-colors duration-150 cursor-pointer"
            >
              <div className="overflow-hidden">
                <p className="text-xs text-[#7e8088] leading-tight">Workspace</p>
                <p className="text-sm font-medium text-[#ededed] truncate mt-0.5">
                  {workspaceLabel}
                </p>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#7e8088] transition-transform duration-150 shrink-0 ml-2 ${
                  roleDropdownOpen ? 'rotate-180 text-[#ededed]' : ''
                }`}
                strokeWidth={1.5}
              />
            </button>

            {roleDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#191b1f] border border-[#ededed]/[0.12] rounded-xl z-50 p-1.5 space-y-0.5 shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
                <div className="px-2.5 py-1.5 text-xs text-[#7e8088]">Switch persona</div>
                {demoRoles.map((r) => {
                  const RoleIcon = r.icon;
                  const isCurrent =
                    currentUser?.role === r.id ||
                    (r.id === 'WARDEN' && currentUser?.role === 'ADMIN');
                  return (
                    <button
                      key={r.id}
                      onClick={() => {
                        onSwitchRole(r.id);
                        setRoleDropdownOpen(false);
                      }}
                      className={`w-full px-2.5 py-2 text-left rounded-lg text-xs transition-colors duration-150 flex items-center gap-2.5 cursor-pointer ${
                        isCurrent
                          ? 'bg-[#22252a] text-[#ededed] font-medium'
                          : 'text-[#a1a1a6] hover:bg-[#22252a]/60 hover:text-[#ededed]'
                      }`}
                    >
                      <RoleIcon
                        className={`w-4 h-4 shrink-0 ${
                          isCurrent ? 'text-[#e5a93c]' : 'text-[#7e8088]'
                        }`}
                        strokeWidth={1.5}
                      />
                      <div className="overflow-hidden">
                        <div className="truncate">{r.label}</div>
                        <div className="text-xs text-[#7e8088] truncate">{r.name}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <p className="px-3 pb-2 text-xs text-[#7e8088]">Navigation</p>

          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full h-9 flex items-center justify-between px-3 rounded-lg text-sm transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-[#22252a] text-[#ededed] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                      : 'text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#191b1f]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <span className="w-4 flex items-center justify-center shrink-0">
                      <Icon
                        className={`w-4 h-4 ${isActive ? 'text-[#e5a93c]' : 'text-[#7e8088]'}`}
                        strokeWidth={1.5}
                      />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className="text-xs font-mono text-[#4cc38a]">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="p-3 border-t border-[#ededed]/[0.08]">
          <div className="flex items-center justify-between p-2 rounded-lg bg-[#141518] border border-[#ededed]/[0.08]">
            <div
              onClick={onOpenProfile}
              title="Edit profile"
              className="flex items-center gap-2.5 overflow-hidden flex-1 cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-md bg-[#22252a] border border-[#ededed]/[0.08] flex items-center justify-center font-medium text-xs text-[#ededed] shrink-0">
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-medium text-[#ededed] truncate group-hover:text-[#e5a93c] transition-colors duration-150">
                  {currentUser?.name}
                </p>
                <p className="text-xs text-[#7e8088] font-mono tabular-nums truncate">
                  {currentUser?.roomNumber ? `Room ${currentUser.roomNumber}` : currentUser?.role}
                </p>
              </div>
            </div>

            <button
              onClick={onLogout}
              title="Sign out"
              aria-label="Sign out"
              className="p-1.5 rounded-md text-[#7e8088] hover:text-[#ededed] hover:bg-[#22252a] transition-colors duration-150 shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
