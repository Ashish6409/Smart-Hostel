import React, { useState, useEffect } from 'react';
import {
  Building,
  AlertTriangle,
  Utensils,
  Shield,
  CreditCard,
  ArrowRight,
  Activity
} from 'lucide-react';
import api from '../services/api';

export default function OverviewView({ setActiveTab }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/analytics/executive');
      setAnalytics(res.data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  const blocks = analytics?.blockStats || [
    { block: 'Block A', capacity: 18, occupancy: 17, occupancyRate: 94 },
    { block: 'Block B', capacity: 10, occupancy: 5, occupancyRate: 50 },
    { block: 'Block C', capacity: 8, occupancy: 1, occupancyRate: 13 }
  ];

  const modules = [
    {
      id: 'rooms',
      title: 'Room Allocation',
      desc: 'Lifestyle compatibility scoring, bed inventory, and warden room allotment.',
      icon: Building
    },
    {
      id: 'complaints',
      title: 'Complaint Management',
      desc: 'Automatic category tagging, priority triage, and technician dispatch.',
      icon: AlertTriangle
    },
    {
      id: 'mess',
      title: 'Mess Demand Forecast',
      desc: 'Daily attendance forecasting and student leave rebates to reduce waste.',
      icon: Utensils
    },
    {
      id: 'maintenance',
      title: 'Predictive Maintenance',
      desc: 'Tracks recurring 30-day asset tickets before critical equipment failure.',
      icon: Activity
    },
    {
      id: 'security',
      title: 'Gate Security & QR',
      desc: 'Digital student and visitor passes with live QR gate logging and curfew checks.',
      icon: Shield
    },
    {
      id: 'fees',
      title: 'Fee Invoicing Ledger',
      desc: 'Semester billing, late fee tracking, payment records, and receipts.',
      icon: CreditCard
    }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header & Operational Alerts */}
      <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6 space-y-5">
        <div>
          <h1 className="text-2xl font-medium text-[#ededed] tracking-tight">
            Hostel Operations
          </h1>
          <p className="mt-1 text-sm text-[#a1a1a6] max-w-2xl">
            Live room occupancy, complaint triage, mess demand forecasts, and 30-day asset alerts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-[#141518] border border-[#ededed]/[0.08] rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-[#e5a93c] shrink-0 mt-0.5" strokeWidth={1.5} />
            <div className="text-xs">
              <p className="font-medium text-[#ededed]">Maintenance watch</p>
              <p className="text-[#a1a1a6] mt-0.5">
                8 rooms logged repeat maintenance complaints in the past 30 days.
              </p>
            </div>
          </div>

          <div className="bg-[#141518] border border-[#ededed]/[0.08] rounded-xl p-4 flex items-start gap-3">
            <Building className="w-4 h-4 text-[#7e8088] shrink-0 mt-0.5" strokeWidth={1.5} />
            <div className="text-xs">
              <p className="font-medium text-[#ededed]">Block A near capacity</p>
              <p className="text-[#a1a1a6] mt-0.5 tabular-nums">
                Occupancy at 96%. Routing new admissions to Blocks B and C.
              </p>
            </div>
          </div>

          <div className="bg-[#141518] border border-[#ededed]/[0.08] rounded-xl p-4 flex items-start gap-3">
            <Utensils className="w-4 h-4 text-[#4cc38a] shrink-0 mt-0.5" strokeWidth={1.5} />
            <div className="text-xs">
              <p className="font-medium text-[#ededed]">Mess prep adjusted</p>
              <p className="text-[#a1a1a6] mt-0.5 tabular-nums">
                45 fewer meals scheduled tonight, saving ₹3,800 vs baseline.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-5 flex flex-col justify-between">
          <span className="text-xs text-[#a1a1a6]">Campus occupancy</span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-medium text-[#ededed] tabular-nums">
              {analytics?.summary?.overallOccupancyRate || 64}%
            </span>
            <span className="text-xs text-[#7e8088] font-mono tabular-nums">
              {analytics?.summary?.totalOccupancy || 23} / {analytics?.summary?.totalCapacity || 36} beds
            </span>
          </div>
          <div className="mt-3 w-full bg-[#22252a] rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-[#d99b26] h-1.5 rounded-full"
              style={{ width: `${analytics?.summary?.overallOccupancyRate || 64}%` }}
            />
          </div>
        </div>

        <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-5 flex flex-col justify-between">
          <span className="text-xs text-[#a1a1a6]">Predictive alerts</span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-medium text-[#e5a93c] tabular-nums">
              {analytics?.summary?.activeAlertsCount || 2}
            </span>
            <span className="text-xs text-[#7e8088]">Chronic failures</span>
          </div>
          <p className="mt-2 text-xs text-[#7e8088] truncate">
            AC in A-104 (4) · Plumbing in B-102
          </p>
        </div>

        <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-5 flex flex-col justify-between">
          <span className="text-xs text-[#a1a1a6]">Mess forecast</span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-medium text-[#ededed] tabular-nums">420</span>
            <span className="text-xs text-[#7e8088] font-mono tabular-nums">Prep 430</span>
          </div>
          <p className="mt-2 text-xs text-[#4cc38a] tabular-nums">
            35 meals saved vs 465 avg
          </p>
        </div>

        <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-5 flex flex-col justify-between">
          <span className="text-xs text-[#a1a1a6]">Active visitors</span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-medium text-[#ededed] tabular-nums">
              {analytics?.summary?.activeVisitorsCount || 2}
            </span>
            <span className="text-xs text-[#7e8088]">On campus</span>
          </div>
          <p className="mt-2 text-xs text-[#e5484d] tabular-nums">1 overstay flagged</p>
        </div>
      </div>

      {/* Block Occupancy + Maintenance Hotspots */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-medium text-[#ededed]">
                Block capacity & occupancy
              </h2>
              <p className="text-xs text-[#7e8088] mt-0.5">
                Current bed allocation across hostel blocks
              </p>
            </div>
            <button
              onClick={() => setActiveTab('rooms')}
              className="text-xs font-medium text-[#e5a93c] hover:text-[#ededed] flex items-center gap-1 transition-colors duration-150 cursor-pointer"
            >
              <span>Manage rooms</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="space-y-3">
            {blocks.map((b) => {
              const isHigh = b.occupancyRate >= 90;
              return (
                <div
                  key={b.block}
                  className="bg-[#141518] border border-[#ededed]/[0.08] rounded-xl p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-lg bg-[#22252a] border border-[#ededed]/[0.08] flex items-center justify-center font-mono text-xs text-[#ededed]">
                        {b.block.split(' ')[1]}
                      </span>
                      <div>
                        <h4 className="font-medium text-[#ededed] text-sm">{b.block}</h4>
                        <p className="text-xs text-[#7e8088] tabular-nums">
                          {b.occupancy} of {b.capacity} beds occupied
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-sm font-mono tabular-nums font-medium ${
                          isHigh ? 'text-[#e5a93c]' : 'text-[#ededed]'
                        }`}
                      >
                        {b.occupancyRate}%
                      </span>
                      <p className="text-xs text-[#7e8088] tabular-nums">
                        {b.capacity - b.occupancy} vacant
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 w-full bg-[#22252a] rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full ${
                        isHigh ? 'bg-[#d99b26]' : 'bg-[#7e8088]'
                      }`}
                      style={{ width: `${b.occupancyRate}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-medium text-[#ededed]">Chronic hotspots</h2>
            <p className="text-xs text-[#7e8088] mt-0.5 mb-4">
              Repeated tickets within a 30-day window
            </p>

            {loading ? (
              <p className="text-xs text-[#7e8088] py-4">Loading alerts</p>
            ) : (analytics?.alerts || []).length === 0 ? (
              <p className="text-xs text-[#7e8088] py-4">No active hotspots</p>
            ) : (
              <div className="space-y-2.5">
                {(analytics?.alerts || []).map((alert) => (
                  <div
                    key={alert.id}
                    className="p-3.5 rounded-xl bg-[#141518] border border-[#ededed]/[0.08]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-[#e5a93c]">
                        Room {alert.roomNumber}
                      </span>
                      <span className="text-xs text-[#7e8088] font-mono tabular-nums">
                        {alert.complaintCount} / 30d
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#ededed]">{alert.category}</p>
                    <p className="mt-1 text-xs text-[#a1a1a6] line-clamp-2">
                      {alert.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setActiveTab('maintenance')}
            className="mt-4 w-full h-9 bg-[#22252a] hover:bg-[#2a2e35] text-[#ededed] text-xs font-medium rounded-lg border border-[#ededed]/[0.08] transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Maintenance board</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Core Modules */}
      <div>
        <h2 className="text-base font-medium text-[#ededed] mb-4">Operations modules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="group p-5 bg-[#191b1f] hover:bg-[#22252a]/70 border border-[#ededed]/[0.08] rounded-xl text-left transition-colors duration-150 flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <Icon
                      className="w-4 h-4 text-[#7e8088] group-hover:text-[#e5a93c] transition-colors duration-150"
                      strokeWidth={1.5}
                    />
                    <h3 className="font-medium text-[#ededed] text-sm">{item.title}</h3>
                  </div>
                  <p className="text-xs text-[#a1a1a6] leading-relaxed">{item.desc}</p>
                </div>
                <div className="mt-4 flex items-center text-xs font-medium text-[#7e8088] group-hover:text-[#ededed] transition-colors duration-150">
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" strokeWidth={1.5} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
