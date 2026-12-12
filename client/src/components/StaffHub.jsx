import React, { useState, useEffect } from 'react';
import { Wrench, CheckCircle2, Check } from 'lucide-react';
import api from '../services/api';

export default function StaffHub({ currentUser }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resolutionNotes, setResolutionNotes] = useState({});

  useEffect(() => {
    fetchAssigned();
  }, []);

  const fetchAssigned = async () => {
    setLoading(true);
    try {
      const res = await api.get('/complaints?assignedToMe=true');
      setComplaints(res.data.complaints || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (id) => {
    const note = resolutionNotes[id] || 'Inspected and repaired on-site.';
    try {
      await api.patch(`/complaints/${id}/status`, {
        status: 'RESOLVED',
        resolutionNotes: note
      });
      fetchAssigned();
    } catch (err) {
      alert('Failed to update ticket');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6 flex items-center gap-4">
        <div className="w-10 h-10 rounded-lg bg-[#22252a] border border-[#ededed]/[0.08] flex items-center justify-center text-[#e5a93c] shrink-0">
          <Wrench className="w-4 h-4" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="text-xl font-medium text-[#ededed] tracking-tight">Work orders</h1>
          <p className="text-xs text-[#a1a1a6] mt-0.5">
            {currentUser?.name} · HVAC & electrical maintenance
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-[#ededed]">Assigned tickets</h2>
          <span className="text-xs text-[#7e8088] font-mono tabular-nums">
            {complaints.length} open
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-[#7e8088] text-xs">Loading work orders</div>
        ) : complaints.length === 0 ? (
          <div className="p-8 text-center bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl text-[#4cc38a] text-xs flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
            <span>No pending work orders. All assigned tickets are resolved.</span>
          </div>
        ) : (
          <div className="space-y-3">
            {complaints.map((c) => (
              <div
                key={c.id}
                className="p-5 bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono text-[#e5a93c] bg-[#e5a93c]/10 px-2 py-0.5 rounded border border-[#e5a93c]/25">
                      {c.ticketNumber}
                    </span>
                    <span className="font-mono px-2 py-0.5 rounded bg-[#e5484d]/10 text-[#e5484d] border border-[#e5484d]/25">
                      {c.priority}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#22252a] text-[#a1a1a6] border border-[#ededed]/[0.08]">
                      {c.category}
                    </span>
                    <span className="font-mono px-2 py-0.5 rounded bg-[#22252a] text-[#ededed] border border-[#ededed]/[0.08]">
                      Room {c.roomNumber}
                    </span>
                  </div>

                  <span
                    className={`text-xs font-mono px-2 py-0.5 rounded border ${
                      c.status === 'RESOLVED'
                        ? 'bg-[#4cc38a]/10 text-[#4cc38a] border-[#4cc38a]/25'
                        : 'bg-[#e5a93c]/10 text-[#e5a93c] border-[#e5a93c]/25'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>

                <p className="text-sm text-[#ededed]">{c.rawText}</p>

                <p className="text-xs text-[#7e8088]">
                  Reported by <span className="text-[#a1a1a6]">{c.user?.name}</span> ·{' '}
                  <span className="font-mono">{c.user?.email}</span>
                </p>

                {c.status !== 'RESOLVED' && (
                  <div className="pt-3 border-t border-[#ededed]/[0.08] flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="Repair notes (e.g. replaced capacitor)"
                      value={resolutionNotes[c.id] || ''}
                      onChange={(e) =>
                        setResolutionNotes({ ...resolutionNotes, [c.id]: e.target.value })
                      }
                      className="flex-1 bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-lg px-3 py-2 text-xs text-[#ededed] placeholder-[#7e8088] focus:outline-none transition-colors duration-150"
                    />
                    <button
                      onClick={() => handleResolve(c.id)}
                      className="h-9 px-4 bg-[#ededed] hover:bg-white text-[#141518] font-medium text-xs rounded-lg transition-colors duration-150 flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <Check className="w-4 h-4" strokeWidth={1.5} />
                      <span>Mark resolved</span>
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
