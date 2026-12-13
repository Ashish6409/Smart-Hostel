import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import LoginView from './components/LoginView';
import StudentHub from './components/StudentHub';
import StaffHub from './components/StaffHub';
import OverviewView from './components/OverviewView';
import RoomAllocationView from './components/RoomAllocationView';
import ComplaintView from './components/ComplaintView';
import MessDemandView from './components/MessDemandView';
import PredictiveMaintenanceView from './components/PredictiveMaintenanceView';
import SecurityView from './components/SecurityView';
import FeeManagementView from './components/FeeManagementView';
import HostelAssistantWidget from './components/HostelAssistantWidget';
import ProfileEditModal from './components/ProfileEditModal';
import api from './services/api';
import {
  Menu,
  LogOut,
  ChevronRight,
  Building2,
  Pencil
} from 'lucide-react';

const TAB_TITLES = {
  'student-hub': 'Student hub',
  'staff-hub': 'Work orders',
  overview: 'Executive overview',
  rooms: 'Room allocation',
  maintenance: 'Predictive maintenance',
  complaints: 'Complaints',
  mess: 'Mess demand',
  security: 'Gate security',
  fees: 'Fee ledger'
};

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('student-hub');
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  useEffect(() => {
    initAuth();
  }, []);

  const getDefaultTabForRole = (role) => {
    if (role === 'STUDENT') return 'student-hub';
    if (role === 'SECURITY') return 'security';
    if (role === 'STAFF') return 'staff-hub';
    return 'overview';
  };

  const initAuth = async () => {
    const token = localStorage.getItem('smart_hostel_token');
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    try {
      const res = await api.get('/auth/me');
      setCurrentUser(res.data.user);
      setActiveTab(getDefaultTabForRole(res.data.user?.role));
    } catch (err) {
      localStorage.removeItem('smart_hostel_token');
      setCurrentUser(null);
    } finally {
      setCheckingAuth(false);
    }
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setActiveTab(getDefaultTabForRole(user?.role));
  };

  const handleSwitchRole = async (role) => {
    try {
      const res = await api.post('/auth/switch-demo-role', { role });
      localStorage.setItem('smart_hostel_token', res.data.token);
      setCurrentUser(res.data.user);
      setActiveTab(getDefaultTabForRole(res.data.user?.role));
    } catch (err) {
      alert('Unable to switch demo role');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('smart_hostel_token');
    setCurrentUser(null);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#141518] flex items-center justify-center text-[#a1a1a6]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#191b1f] border border-[#ededed]/[0.08] flex items-center justify-center">
            <Building2 className="w-5 h-5 text-[#e5a93c]" strokeWidth={1.5} />
          </div>
          <span className="text-xs font-medium text-[#a1a1a6]">Loading SmartHostel</span>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#141518] text-[#ededed] flex flex-col md:flex-row antialiased overflow-x-hidden">
      <Sidebar
        currentUser={currentUser}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setMobileSidebarOpen(false);
        }}
        onSwitchRole={handleSwitchRole}
        onLogout={handleLogout}
        onOpenProfile={() => setProfileModalOpen(true)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen overflow-y-auto">
        <header className="h-14 border-b border-[#ededed]/[0.08] bg-[#0f1012] px-4 sm:px-8 flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg bg-[#191b1f] border border-[#ededed]/[0.08] text-[#a1a1a6] hover:text-[#ededed] transition-colors duration-150 cursor-pointer shrink-0"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" strokeWidth={1.5} />
            </button>

            <div className="flex items-center gap-1.5 text-sm min-w-0">
              <span className="text-[#7e8088] hidden sm:inline">SmartHostel</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#7e8088] hidden sm:inline shrink-0" strokeWidth={1.5} />
              <span className="font-medium text-[#ededed] truncate">
                {TAB_TITLES[activeTab] || activeTab}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center bg-[#141518] p-1 rounded-lg border border-[#ededed]/[0.08] gap-1 text-xs">
              <span className="text-[#7e8088] px-2">Role</span>
              {[
                { id: 'STUDENT', label: 'Student', role: 'STUDENT' },
                { id: 'WARDEN', label: 'Warden', role: 'WARDEN' },
                { id: 'STAFF', label: 'Technician', role: 'STAFF' },
                { id: 'SECURITY', label: 'Guard', role: 'SECURITY' }
              ].map((r) => {
                const isCurrent =
                  currentUser?.role === r.role ||
                  (r.role === 'WARDEN' && currentUser?.role === 'ADMIN');
                return (
                  <button
                    key={r.id}
                    onClick={() => handleSwitchRole(r.role)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors duration-150 cursor-pointer ${
                      isCurrent
                        ? 'bg-[#22252a] text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]'
                        : 'text-[#7e8088] hover:text-[#ededed]'
                    }`}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden sm:inline-flex items-center gap-2 text-xs font-mono text-[#7e8088]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
              <span>Online</span>
            </div>

            <div className="flex items-center gap-2 pl-3 border-l border-[#ededed]/[0.08]">
              <button
                onClick={() => setProfileModalOpen(true)}
                title="Edit profile"
                className="flex items-center gap-2.5 px-2 py-1 rounded-lg hover:bg-[#191b1f] transition-colors duration-150 text-left group cursor-pointer"
              >
                <div className="w-7 h-7 rounded-md bg-[#22252a] border border-[#ededed]/[0.08] flex items-center justify-center font-medium text-xs text-[#ededed]">
                  {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-medium text-[#ededed] leading-tight truncate max-w-32">
                      {currentUser?.name}
                    </p>
                    <Pencil
                      className="w-3 h-3 text-[#7e8088] group-hover:text-[#a1a1a6] transition-colors duration-150"
                      strokeWidth={1.5}
                    />
                  </div>
                  <p className="text-xs text-[#7e8088] font-mono tabular-nums leading-tight">
                    {currentUser?.roomNumber ? `Room ${currentUser.roomNumber}` : currentUser?.role}
                  </p>
                </div>
              </button>

              <button
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="p-2 rounded-lg text-[#7e8088] hover:text-[#ededed] hover:bg-[#191b1f] transition-colors duration-150 cursor-pointer"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto animate-enter">
          {activeTab === 'student-hub' && (
            <StudentHub
              currentUser={currentUser}
              onNavigate={setActiveTab}
              onOpenProfile={() => setProfileModalOpen(true)}
            />
          )}

          {activeTab === 'staff-hub' && <StaffHub currentUser={currentUser} />}

          {activeTab === 'overview' && <OverviewView setActiveTab={setActiveTab} />}

          {activeTab === 'rooms' && (
            <RoomAllocationView currentUser={currentUser} onSwitchRole={handleSwitchRole} />
          )}

          {activeTab === 'complaints' && <ComplaintView currentUser={currentUser} />}

          {activeTab === 'mess' && <MessDemandView currentUser={currentUser} />}

          {activeTab === 'maintenance' && (
            <PredictiveMaintenanceView currentUser={currentUser} />
          )}

          {activeTab === 'security' && <SecurityView currentUser={currentUser} />}

          {activeTab === 'fees' && <FeeManagementView currentUser={currentUser} />}
        </main>
      </div>

      <HostelAssistantWidget currentUser={currentUser} />

      <ProfileEditModal
        currentUser={currentUser}
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        onProfileUpdated={(updatedUser) => {
          setCurrentUser(updatedUser);
        }}
      />
    </div>
  );
}
