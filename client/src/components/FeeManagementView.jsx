import React, { useState, useEffect } from 'react';
import { CheckCircle2, Receipt, X } from 'lucide-react';
import api from '../services/api';

export default function FeeManagementView({ currentUser }) {
  const [invoices, setInvoices] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState(null);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const isAdminOrWarden = currentUser?.role === 'ADMIN' || currentUser?.role === 'WARDEN';

  useEffect(() => {
    fetchInvoices();
    if (isAdminOrWarden) {
      fetchAnalytics();
    }
  }, [currentUser]);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const url = isAdminOrWarden ? '/fees/all' : '/fees/my-invoices';
      const res = await api.get(url);
      setInvoices(res.data.invoices || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/fees/analytics');
      setAnalytics(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePay = async (invoiceId) => {
    setPayingId(invoiceId);
    try {
      const res = await api.post(`/fees/pay/${invoiceId}`, {
        paymentMethod: 'UPI / NetBanking'
      });
      alert(`Payment recorded. Transaction ID: ${res.data.transactionId}`);
      fetchInvoices();
      if (isAdminOrWarden) fetchAnalytics();
    } catch (err) {
      alert(err.response?.data?.error || 'Payment failed');
    } finally {
      setPayingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-[#ededed] tracking-tight">Fee Ledger</h1>
        <p className="text-sm text-[#a1a1a6] mt-1">
          Semester billing, late fine tracking, payment settlement, and fee receipts.
        </p>
      </div>

      {isAdminOrWarden && analytics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-5">
            <span className="text-xs text-[#a1a1a6]">Total billed</span>
            <p className="text-2xl font-medium text-[#ededed] mt-2 tabular-nums">
              ₹{analytics.totalBilled?.toLocaleString()}
            </p>
            <p className="text-xs text-[#7e8088] mt-1">Hostel & mess invoices</p>
          </div>

          <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-5">
            <span className="text-xs text-[#a1a1a6]">Collected</span>
            <p className="text-2xl font-medium text-[#4cc38a] mt-2 tabular-nums">
              ₹{analytics.totalCollected?.toLocaleString()}
            </p>
            <p className="text-xs text-[#7e8088] mt-1 tabular-nums">
              {analytics.paidCount} settled
            </p>
          </div>

          <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-5">
            <span className="text-xs text-[#a1a1a6]">Overdue</span>
            <p className="text-2xl font-medium text-[#e5484d] mt-2 tabular-nums">
              ₹{analytics.totalOverdue?.toLocaleString()}
            </p>
            <p className="text-xs text-[#7e8088] mt-1 tabular-nums">
              {analytics.overdueCount} accounts
            </p>
          </div>

          <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-xl p-5">
            <span className="text-xs text-[#a1a1a6]">Collection rate</span>
            <p className="text-2xl font-medium text-[#e5a93c] mt-2 tabular-nums">
              {analytics.collectionRate}%
            </p>
            <div className="mt-3 w-full bg-[#22252a] rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-[#d99b26] h-1.5 rounded-full"
                style={{ width: `${analytics.collectionRate}%` }}
              />
            </div>
          </div>
        </div>
      )}

      <div className="bg-[#191b1f] border border-[#ededed]/[0.08] rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-medium text-[#ededed]">
              {isAdminOrWarden ? 'Campus invoices' : 'My invoices & receipts'}
            </h2>
            <p className="text-xs text-[#7e8088]">Itemized hostel residence billing</p>
          </div>
          <span className="text-xs text-[#7e8088] font-mono tabular-nums">
            {invoices.length} invoices
          </span>
        </div>

        {loading ? (
          <div className="py-8 text-center text-[#7e8088] text-xs">Loading fee records</div>
        ) : invoices.length === 0 ? (
          <div className="p-8 text-center bg-[#141518] border border-[#ededed]/[0.08] rounded-xl text-[#7e8088] text-xs">
            No invoices found.
          </div>
        ) : (
          <div className="space-y-3">
            {invoices.map((inv) => (
              <div
                key={inv.id}
                className="p-5 bg-[#141518] border border-[#ededed]/[0.08] rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono text-[#ededed] bg-[#22252a] px-2 py-0.5 rounded border border-[#ededed]/[0.08]">
                      {inv.invoiceNumber}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#191b1f] text-[#a1a1a6] border border-[#ededed]/[0.08]">
                      {inv.term}
                    </span>
                    <span
                      className={`font-mono px-2 py-0.5 rounded border ${
                        inv.status === 'PAID'
                          ? 'bg-[#4cc38a]/10 text-[#4cc38a] border-[#4cc38a]/25'
                          : inv.status === 'OVERDUE'
                            ? 'bg-[#e5484d]/10 text-[#e5484d] border-[#e5484d]/25'
                            : 'bg-[#e5a93c]/10 text-[#e5a93c] border-[#e5a93c]/25'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>

                  {inv.user && (
                    <p className="text-xs text-[#ededed] mt-2">
                      {inv.user.name}{' '}
                      <span className="font-mono text-[#7e8088]">
                        ({inv.user.rollNumber}) · Room {inv.user.roomNumber || 'Hostel'}
                      </span>
                    </p>
                  )}

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#a1a1a6] font-mono tabular-nums">
                    <span>Rent ₹{inv.baseRent?.toLocaleString()}</span>
                    <span className="text-[#7e8088]">·</span>
                    <span>Mess ₹{inv.messFee?.toLocaleString()}</span>
                    <span className="text-[#7e8088]">·</span>
                    <span>Amenities ₹{inv.amenitiesFee?.toLocaleString()}</span>
                    {inv.lateFine > 0 && (
                      <>
                        <span className="text-[#7e8088]">·</span>
                        <span className="text-[#e5484d]">
                          Late fine +₹{inv.lateFine?.toLocaleString()}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-[#7e8088] mt-1 font-mono tabular-nums">
                    Due {new Date(inv.dueDate).toLocaleDateString()}
                    {inv.paidAt && ` · Settled ${new Date(inv.paidAt).toLocaleDateString()}`}
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t md:border-t-0 pt-3 md:pt-0 border-[#ededed]/[0.08] gap-2 shrink-0">
                  <div className="text-left md:text-right">
                    <span className="text-xs text-[#7e8088]">Total payable</span>
                    <p className="text-xl font-medium text-[#ededed] tabular-nums">
                      ₹{(inv.totalPayable || inv.totalAmount)?.toLocaleString()}
                    </p>
                  </div>

                  {inv.status !== 'PAID' ? (
                    <button
                      onClick={() => handlePay(inv.id)}
                      disabled={payingId === inv.id}
                      className="h-9 px-4 bg-[#ededed] hover:bg-white text-[#141518] font-medium text-xs rounded-lg transition-colors duration-150 cursor-pointer disabled:opacity-50"
                    >
                      {payingId === inv.id ? 'Processing' : 'Pay online'}
                    </button>
                  ) : (
                    <button
                      onClick={() => setSelectedReceipt(inv)}
                      className="h-8 px-3 bg-[#22252a] hover:bg-[#2a2e35] text-[#ededed] text-xs font-medium rounded-lg border border-[#ededed]/[0.08] transition-colors duration-150 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Receipt className="w-3.5 h-3.5 text-[#4cc38a]" strokeWidth={1.5} />
                      <span>Receipt</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedReceipt && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-[#191b1f] border border-[#ededed]/[0.1] rounded-2xl max-w-md w-full p-6 space-y-4 animate-enter">
            <div className="flex justify-between items-center border-b border-[#ededed]/[0.08] pb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#4cc38a]" strokeWidth={1.5} />
                <h3 className="font-medium text-[#ededed] text-base">Fee receipt</h3>
              </div>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="p-1.5 rounded-lg text-[#7e8088] hover:text-[#ededed] hover:bg-[#22252a] transition-colors duration-150 cursor-pointer"
                aria-label="Close receipt"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="space-y-2 text-xs text-[#a1a1a6] font-mono tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#7e8088]">Receipt</span>
                <span className="text-[#ededed]">{selectedReceipt.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7e8088]">Transaction</span>
                <span className="text-[#e5a93c]">
                  {selectedReceipt.transactionId || 'TXN-HOSTEL-001'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7e8088]">Term</span>
                <span>{selectedReceipt.term}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7e8088]">Paid on</span>
                <span>{new Date(selectedReceipt.paidAt || Date.now()).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7e8088]">Method</span>
                <span>{selectedReceipt.paymentMethod || 'UPI Online'}</span>
              </div>

              <div className="border-t border-[#ededed]/[0.08] pt-3 space-y-1.5">
                <div className="flex justify-between">
                  <span>Room base rent</span>
                  <span>₹{selectedReceipt.baseRent?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Mess advance</span>
                  <span>₹{selectedReceipt.messFee?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Amenities & maintenance</span>
                  <span>₹{selectedReceipt.amenitiesFee?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-t border-[#ededed]/[0.08] pt-2 text-sm font-medium text-[#4cc38a]">
                  <span>Amount paid</span>
                  <span>₹{selectedReceipt.totalAmount?.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedReceipt(null)}
              className="w-full h-9 bg-[#ededed] hover:bg-white text-[#141518] font-medium text-xs rounded-lg transition-colors duration-150 cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
