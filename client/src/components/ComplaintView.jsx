import React, { useState, useEffect } from 'react';
import { Send, CheckCircle2, Wrench, User } from 'lucide-react';
import api from '../services/api';

export default function ComplaintView({ currentUser }) {
  const [complaintText, setComplaintText] = useState('');
  const [aiPreview, setAiPreview] = useState(null);
  const [typingTimeout, setTypingTimeout] = useState(null);

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [filterCategory, setFilterCategory] = useState('ALL');

  useEffect(() => {
    fetchComplaints();
  }, [filterCategory]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const url =
        filterCategory === 'ALL'
          ? '/complaints'
          : `/complaints?category=${encodeURIComponent(filterCategory)}`;
      const res = await api.get(url);
      setComplaints(res.data.complaints || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTextChange = (e) => {
    const text = e.target.value;
    setComplaintText(text);

    if (typingTimeout) clearTimeout(typingTimeout);

    if (text.trim().length > 4) {
      setTypingTimeout(
        setTimeout(async () => {
          try {
            const res = await api.post('/complaints/preview-ai', {
              text,
              roomNumber: currentUser?.roomNumber
            });
            setAiPreview(res.data.aiResult);
          } catch (err) {
            console.error(err);
          }
        }, 300)
      );
    } else {
      setAiPreview(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!complaintText.trim()) return;

    setSubmitting(true);
    try {
      const res = await api.post('/complaints', { text: complaintText });
      setComplaintText('');
      setAiPreview(null);
      fetchComplaints();
      alert(
        `Ticket ${res.data.complaint.ticketNumber} created and assigned to ${
          res.data.assignedTechnician?.name || 'on-duty staff'
        }.`
      );
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.patch(`/complaints/${id}/status`, {
        status,
        resolutionNotes: status === 'RESOLVED' ? 'Repaired and verified on-site.' : undefined
      });
      fetchComplaints();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'CRITICAL':
        return 'bg-[#e5484d]/10 text-[#e5484d] border-[#e5484d]/25';
      case 'HIGH':
        return 'bg-[#e5a93c]/10 text-[#e5a93c] border-[#e5a93c]/25';
      case 'MEDIUM':
        return 'bg-[#22252a] text-[#ededed] border-[#ededed]/[0.12]';
      default:
        return 'bg-[#22252a] text-[#a1a1a6] border-[#ededed]/[0.08]';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-[#ededed] tracking-tight">
          Complaint Management
        </h1>
        <p className="text-sm text-[#a1a1a6] mt-1">
          Submit a maintenance issue in plain text to auto-classify category, priority, and staff dispatch.
        </p>
      </div>

      {/* Submission Panel */}
      <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-medium text-[#ededed]">Submit ticket</h2>
          <p className="text-xs text-[#7e8088] mt-1">
            Example: &ldquo;AC in room A-104 is blowing warm air&rdquo; or &ldquo;Water pipe leaking in bathroom B-102&rdquo;
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            rows={3}
            value={complaintText}
            onChange={handleTextChange}
            placeholder="Describe the maintenance or facility issue"
            className="w-full bg-[#141518] border border-[#ededed]/[0.08] focus:border-[#d99b26] rounded-xl p-3.5 text-sm text-[#ededed] placeholder-[#7e8088] focus:outline-none leading-relaxed transition-colors duration-150"
          />

          {aiPreview && (
            <div className="p-4 rounded-xl bg-[#141518] border border-[#ededed]/[0.08] space-y-2.5 animate-enter">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#ededed]">Automatic triage preview</span>
                <span className="font-mono tabular-nums text-[#4cc38a]">
                  {aiPreview.confidence}% confidence
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-md bg-[#191b1f] text-[#a1a1a6] border border-[#ededed]/[0.08]">
                  Category <strong className="font-medium text-[#ededed] ml-1">{aiPreview.category}</strong>
                </span>

                <span
                  className={`font-mono px-2.5 py-1 rounded-md border ${getPriorityBadgeClass(
                    aiPreview.priority
                  )}`}
                >
                  {aiPreview.priority}
                </span>

                <span className="px-2.5 py-1 rounded-md bg-[#191b1f] text-[#a1a1a6] border border-[#ededed]/[0.08]">
                  Room <strong className="font-mono font-medium text-[#e5a93c] ml-1">{aiPreview.roomNumber}</strong>
                </span>

                <span className="px-2.5 py-1 rounded-md bg-[#191b1f] text-[#a1a1a6] border border-[#ededed]/[0.08]">
                  Assignee{' '}
                  <strong className="font-medium text-[#ededed] ml-1">
                    {aiPreview.category.includes('Plumb')
                      ? 'Rajesh (Plumbing)'
                      : aiPreview.category.includes('HVAC') || aiPreview.category.includes('Elect')
                        ? 'Suresh (HVAC/Elec)'
                        : 'Anil (Civil)'}
                  </strong>
                </span>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || !complaintText.trim()}
              className="h-9 px-4 bg-[#ededed] hover:bg-white disabled:opacity-40 text-[#141518] text-xs font-medium rounded-lg transition-colors duration-150 flex items-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{submitting ? 'Routing ticket' : 'Submit ticket'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Feed */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-medium text-[#ededed]">Ticket ledger</h2>
            <p className="text-xs text-[#7e8088]">Chronological maintenance history</p>
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto overflow-x-auto pb-1 sm:pb-0">
            {['ALL', 'HVAC/AC', 'Plumbing', 'Electrical', 'WiFi/Network', 'Carpentry'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  filterCategory === cat
                    ? 'bg-[#22252a] text-[#ededed] border border-[#ededed]/[0.14]'
                    : 'bg-[#191b1f] text-[#7e8088] hover:text-[#ededed] border border-[#ededed]/[0.08]'
                }`}
              >
                {cat === 'ALL' ? 'All' : cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-[#7e8088] text-xs">Loading tickets</div>
        ) : complaints.length === 0 ? (
          <div className="p-8 text-center bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl text-[#7e8088] text-xs">
            No complaints match the selected category.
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
                    <span className="font-mono text-[#ededed] bg-[#22252a] px-2 py-0.5 rounded border border-[#ededed]/[0.08]">
                      {c.ticketNumber}
                    </span>
                    <span
                      className={`font-mono px-2 py-0.5 rounded border ${getPriorityBadgeClass(
                        c.priority
                      )}`}
                    >
                      {c.priority}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#141518] text-[#a1a1a6] border border-[#ededed]/[0.08]">
                      {c.category}
                    </span>
                    <span className="font-mono px-2 py-0.5 rounded bg-[#e5a93c]/10 text-[#e5a93c] border border-[#e5a93c]/25">
                      Room {c.roomNumber}
                    </span>
                  </div>

                  <span className="text-xs text-[#7e8088] font-mono tabular-nums">
                    {new Date(c.createdAt).toLocaleDateString()}{' '}
                    {new Date(c.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>

                <p className="text-sm text-[#ededed] leading-relaxed">{c.rawText}</p>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-3 border-t border-[#ededed]/[0.08] gap-3">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#7e8088]">
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span className="text-[#a1a1a6]">{c.user?.name || 'Student'}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>
                        Assigned{' '}
                        <span className="text-[#ededed] font-medium">
                          {c.assignedStaff?.name || 'Unassigned'}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-mono px-2 py-0.5 rounded border ${
                        c.status === 'RESOLVED'
                          ? 'bg-[#4cc38a]/10 text-[#4cc38a] border-[#4cc38a]/25'
                          : c.status === 'IN_PROGRESS'
                            ? 'bg-[#e5a93c]/10 text-[#e5a93c] border-[#e5a93c]/25'
                            : 'bg-[#22252a] text-[#a1a1a6] border-[#ededed]/[0.08]'
                      }`}
                    >
                      {c.status}
                    </span>

                    {c.status !== 'RESOLVED' && (
                      <button
                        onClick={() => handleUpdateStatus(c.id, 'RESOLVED')}
                        className="h-7 px-2.5 bg-[#22252a] hover:bg-[#2a2e35] text-[#4cc38a] border border-[#ededed]/[0.08] rounded-md text-xs font-medium transition-colors duration-150 flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>Mark resolved</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
