import React, { useState, useEffect } from 'react';
import { AlertTriangle, Wrench, CheckCircle2 } from 'lucide-react';
import api from '../services/api';

export default function PredictiveMaintenanceView({ currentUser }) {
  const [alerts, setAlerts] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const [alertsRes, statsRes] = await Promise.all([
        api.get('/maintenance/alerts'),
        api.get('/maintenance/analytics')
      ]);
      setAlerts(alertsRes.data.alerts || []);
      setAnalytics(statsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.patch(`/maintenance/alerts/${id}`, { status });
      fetchAlerts();
    } catch (err) {
      alert('Error updating alert status');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-[#ededed] tracking-tight">
          Predictive Maintenance
        </h1>
        <p className="text-sm text-[#a1a1a6] mt-1">
          Scans 30-day complaint history to flag recurring equipment faults before breakdown.
        </p>
      </div>

      {/* Featured Recurring Pattern */}
      <div className="p-6 rounded-2xl bg-[#191b1f] border border-[#ededed]/[0.08] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-medium text-[#ededed]">
            <AlertTriangle className="w-4 h-4 text-[#e5a93c]" strokeWidth={1.5} />
            <span>Recurring breakdown pattern</span>
          </div>
          <span className="text-xs font-mono text-[#7e8088]">30-day rolling window</span>
        </div>

        <div className="p-3.5 rounded-xl bg-[#141518] border border-[#ededed]/[0.08] font-mono text-xs flex flex-wrap items-center gap-2.5 text-[#a1a1a6]">
          <span className="text-[#e5a93c] bg-[#e5a93c]/10 px-2 py-1 rounded border border-[#e5a93c]/25">
            A-104
          </span>
          <span className="text-[#7e8088]">→</span>
          <span className="text-[#ededed] bg-[#22252a] px-2 py-1 rounded border border-[#ededed]/[0.08]">
            HVAC/AC
          </span>
          <span className="text-[#7e8088]">→</span>
          <span className="text-[#e5484d] bg-[#e5484d]/10 px-2 py-1 rounded border border-[#e5484d]/25 tabular-nums">
            4 complaints
          </span>
          <span className="text-[#7e8088]">→</span>
          <span className="text-[#a1a1a6] tabular-nums">30 days</span>
        </div>

        <div className="p-3.5 rounded-xl bg-[#e5a93c]/10 border border-[#e5a93c]/25 text-[#ededed] text-xs flex items-center gap-3">
          <AlertTriangle className="w-4 h-4 text-[#e5a93c] shrink-0" strokeWidth={1.5} />
          <p>
            <strong className="font-medium text-[#e5a93c]">Maintenance watch:</strong> AC unit in
            A-104 has repeated failures. Schedule preventive inspection or compressor service.
          </p>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-5">
          <span className="text-xs text-[#a1a1a6]">Active anomaly alerts</span>
          <p className="text-3xl font-medium text-[#e5a93c] mt-2 tabular-nums">
            {alerts.filter((a) => a.status === 'ACTIVE').length}
          </p>
          <p className="text-xs text-[#7e8088] mt-1">Pending engineering review</p>
        </div>

        <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-5">
          <span className="text-xs text-[#a1a1a6]">Mean time to repair</span>
          <p className="text-3xl font-medium text-[#ededed] mt-2 tabular-nums">
            {analytics?.avgResolutionHours || 14.5} hrs
          </p>
          <p className="text-xs text-[#7e8088] mt-1">Average ticket lifecycle</p>
        </div>

        <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-5">
          <span className="text-xs text-[#a1a1a6]">Resolved tickets</span>
          <p className="text-3xl font-medium text-[#4cc38a] mt-2 tabular-nums">
            {analytics?.resolvedCount || 5}
          </p>
          <p className="text-xs text-[#7e8088] mt-1">Completed service history</p>
        </div>
      </div>

      {/* Board */}
      <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6">
        <h2 className="text-base font-medium text-[#ededed] mb-4">Preventive maintenance log</h2>

        {loading ? (
          <div className="py-8 text-center text-[#7e8088] text-xs">Scanning maintenance logs</div>
        ) : alerts.length === 0 ? (
          <div className="p-8 text-center bg-[#141518] border border-[#ededed]/[0.08] rounded-xl text-[#4cc38a] text-xs">
            No repeated failures detected within the 30-day window.
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="p-5 bg-[#141518] border border-[#ededed]/[0.08] rounded-xl space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`font-mono px-2 py-0.5 rounded border ${
                        alert.severity === 'CRITICAL'
                          ? 'bg-[#e5484d]/10 text-[#e5484d] border-[#e5484d]/25'
                          : 'bg-[#e5a93c]/10 text-[#e5a93c] border-[#e5a93c]/25'
                      }`}
                    >
                      {alert.severity}
                    </span>
                    <span className="text-sm font-medium text-[#ededed]">
                      Room {alert.roomNumber} · {alert.category}
                    </span>
                    <span className="text-xs font-mono text-[#7e8088] tabular-nums">
                      {alert.complaintCount} tickets / {alert.windowDays}d
                    </span>
                  </div>

                  <span
                    className={`text-xs font-mono px-2 py-0.5 rounded border self-start sm:self-auto ${
                      alert.status === 'RESOLVED'
                        ? 'bg-[#4cc38a]/10 text-[#4cc38a] border-[#4cc38a]/25'
                        : alert.status === 'ACKNOWLEDGED'
                          ? 'bg-[#22252a] text-[#ededed] border-[#ededed]/[0.12]'
                          : 'bg-[#e5a93c]/10 text-[#e5a93c] border-[#e5a93c]/25'
                    }`}
                  >
                    {alert.status}
                  </span>
                </div>

                <p className="text-xs text-[#a1a1a6] leading-relaxed">{alert.message}</p>

                <div className="p-3 rounded-lg bg-[#191b1f] border border-[#ededed]/[0.08] text-xs text-[#a1a1a6] flex items-start gap-2.5">
                  <Wrench className="w-4 h-4 text-[#7e8088] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <span className="text-[#ededed] font-medium">Recommendation: </span>
                    {alert.recommendation}
                  </div>
                </div>

                {alert.status !== 'RESOLVED' && (
                  <div className="flex justify-end gap-2 pt-2 border-t border-[#ededed]/[0.08]">
                    {alert.status === 'ACTIVE' && (
                      <button
                        onClick={() => handleUpdateStatus(alert.id, 'ACKNOWLEDGED')}
                        className="h-8 px-3 bg-[#22252a] hover:bg-[#2a2e35] border border-[#ededed]/[0.08] text-[#ededed] text-xs font-medium rounded-lg transition-colors duration-150 cursor-pointer"
                      >
                        Acknowledge
                      </button>
                    )}
                    <button
                      onClick={() => handleUpdateStatus(alert.id, 'RESOLVED')}
                      className="h-8 px-3 bg-[#ededed] hover:bg-white text-[#141518] text-xs font-medium rounded-lg transition-colors duration-150 flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Mark overhaul complete</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
