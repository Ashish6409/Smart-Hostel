import React, { useState, useEffect } from 'react';
import {
  BedDouble,
  User,
  AlertTriangle,
  Utensils,
  QrCode,
  CreditCard,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import api from '../services/api';

export default function StudentHub({ currentUser, onNavigate, onOpenProfile = () => {} }) {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/auth/me');
      setProfile(res.data.user);
    } catch (err) {
      console.error(err);
    }
  };

  const user = profile || currentUser;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-[#ededed] tracking-tight">
            {user?.name || 'Resident account'}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#a1a1a6]">
            <span className="font-mono tabular-nums text-[#ededed]">
              {user?.rollNumber || 'CS23B042'}
            </span>
            <span className="text-[#7e8088]">·</span>
            <span className="font-mono text-[#e5a93c]">
              Room {user?.roomNumber || 'A-104'}
            </span>
            <span className="text-[#7e8088]">·</span>
            <span>Block A</span>
            <button
              onClick={onOpenProfile}
              className="text-[#a1a1a6] hover:text-[#ededed] underline underline-offset-4 transition-colors duration-150 cursor-pointer"
            >
              Edit profile
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={onOpenProfile}
            className="h-9 px-3.5 bg-[#22252a] hover:bg-[#2a2e35] text-[#ededed] text-xs font-medium rounded-lg border border-[#ededed]/[0.08] transition-colors duration-150 flex items-center gap-2 cursor-pointer"
          >
            <User className="w-4 h-4 text-[#a1a1a6]" strokeWidth={1.5} />
            <span>Profile</span>
          </button>
          <button
            onClick={() => onNavigate('security')}
            className="h-9 px-3.5 bg-[#22252a] hover:bg-[#2a2e35] text-[#ededed] text-xs font-medium rounded-lg border border-[#ededed]/[0.08] transition-colors duration-150 flex items-center gap-2 cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-[#e5a93c]" strokeWidth={1.5} />
            <span>Gate pass</span>
          </button>
          <button
            onClick={() => onNavigate('complaints')}
            className="h-9 px-3.5 bg-[#ededed] hover:bg-white text-[#141518] text-xs font-medium rounded-lg transition-colors duration-150 flex items-center gap-2 cursor-pointer"
          >
            <AlertTriangle className="w-4 h-4" strokeWidth={1.5} />
            <span>Report issue</span>
          </button>
        </div>
      </div>

      {/* Resident overview grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Room & Roommate */}
        <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-xs text-[#a1a1a6]">
                <BedDouble className="w-4 h-4 text-[#7e8088]" strokeWidth={1.5} />
                <span>Room allotment</span>
              </div>
              <span className="text-xs font-mono text-[#4cc38a]">Active</span>
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-medium text-[#ededed] font-mono tabular-nums">
                {user?.roomNumber || 'A-104'}
              </span>
              <span className="text-xs text-[#7e8088]">Block A · Floor 1</span>
            </div>
            <p className="text-xs text-[#a1a1a6] mt-1">Double AC · Study desk · Campus LAN</p>

            <div className="mt-4 p-3.5 bg-[#141518] rounded-lg border border-[#ededed]/[0.08] space-y-1">
              <p className="text-xs text-[#7e8088]">Roommate</p>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-[#ededed]">Amit Patel</p>
                <span className="text-xs font-mono text-[#7e8088]">CS23B043</span>
              </div>
              <div className="flex items-center gap-1.5 text-[#4cc38a] text-xs pt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                <span className="tabular-nums">94% schedule match · Late study</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('rooms')}
            className="mt-5 w-full h-9 bg-[#22252a] hover:bg-[#2a2e35] text-[#ededed] text-xs font-medium rounded-lg border border-[#ededed]/[0.08] transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Room allotment & swap</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
          </button>
        </div>

        {/* Mess & Meal Status */}
        <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-xs text-[#a1a1a6]">
                <Utensils className="w-4 h-4 text-[#7e8088]" strokeWidth={1.5} />
                <span>Mess service</span>
              </div>
              <span className="text-xs font-mono text-[#e5a93c]">Opted in</span>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <span className="text-2xl font-medium text-[#ededed]">Dinner</span>
              <span className="text-xs text-[#a1a1a6] font-mono tabular-nums">
                19:30 – 21:30
              </span>
            </div>
            <p className="text-xs text-[#a1a1a6] mt-1 tabular-nums">
              420 expected diners · 430 meals prepared
            </p>

            <div className="mt-4 p-3.5 bg-[#141518] rounded-lg border border-[#ededed]/[0.08] space-y-1">
              <p className="text-xs text-[#7e8088]">Meal status</p>
              <p className="text-sm font-medium text-[#ededed]">Campus Dining Hall</p>
              <p className="text-xs text-[#7e8088]">
                Submit a leave notice before 16:00 to claim a daily meal rebate
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigate('mess')}
            className="mt-5 w-full h-9 bg-[#22252a] hover:bg-[#2a2e35] text-[#ededed] text-xs font-medium rounded-lg border border-[#ededed]/[0.08] transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Leave pass & mess rebate</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
          </button>
        </div>

        {/* Maintenance Requests */}
        <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-xs text-[#a1a1a6]">
                <AlertTriangle className="w-4 h-4 text-[#7e8088]" strokeWidth={1.5} />
                <span>Maintenance tickets</span>
              </div>
              <span className="text-xs text-[#7e8088] font-mono">
                Room {user?.roomNumber || 'A-104'}
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="p-3.5 bg-[#141518] rounded-lg border border-[#ededed]/[0.08]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#ededed]">
                    AC cooling failure in A-104
                  </span>
                  <span className="px-2 py-0.5 bg-[#e5a93c]/10 text-[#e5a93c] rounded text-xs font-mono border border-[#e5a93c]/25">
                    Assigned
                  </span>
                </div>
                <p className="text-[#7e8088] text-xs mt-1">
                  Technician · Suresh Kumar (HVAC)
                </p>
              </div>

              <div className="p-3.5 bg-[#141518] rounded-lg border border-[#ededed]/[0.08]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-[#a1a1a6]">Study table lamp flickering</span>
                  <span className="px-2 py-0.5 bg-[#4cc38a]/10 text-[#4cc38a] rounded text-xs font-mono border border-[#4cc38a]/25">
                    Resolved
                  </span>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('complaints')}
            className="mt-5 w-full h-9 bg-[#22252a] hover:bg-[#2a2e35] text-[#ededed] text-xs font-medium rounded-lg border border-[#ededed]/[0.08] transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>All maintenance tickets</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
          </button>
        </div>

        {/* Fee Ledger */}
        <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-xs text-[#a1a1a6]">
                <CreditCard className="w-4 h-4 text-[#7e8088]" strokeWidth={1.5} />
                <span>Hostel fee ledger</span>
              </div>
              <span className="text-xs font-mono text-[#4cc38a]">Cleared</span>
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-medium text-[#ededed] tabular-nums">₹72,000</span>
              <span className="text-xs text-[#7e8088]">Spring Semester 2026</span>
            </div>
            <p className="text-xs text-[#a1a1a6] mt-1 tabular-nums">
              Room ₹50,000 · Mess ₹18,000 · Amenities ₹4,000
            </p>

            <div className="mt-4 p-3.5 bg-[#141518] rounded-lg border border-[#ededed]/[0.08] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#7e8088] font-mono">INV-2026-S1-001</p>
                <p className="text-xs text-[#4cc38a] mt-0.5">Paid via UPI · ₹0 due</p>
              </div>
              <CheckCircle2 className="w-4 h-4 text-[#4cc38a] shrink-0" strokeWidth={1.5} />
            </div>
          </div>

          <button
            onClick={() => onNavigate('fees')}
            className="mt-5 w-full h-9 bg-[#22252a] hover:bg-[#2a2e35] text-[#ededed] text-xs font-medium rounded-lg border border-[#ededed]/[0.08] transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Receipts & invoices</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
