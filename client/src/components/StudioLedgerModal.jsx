import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, IndianRupee, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import { api } from '../api';

export default function StudioLedgerModal({ isOpen, onClose, currentUser }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadPayments = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const { data } = await api.get('/payments/my-payments');
      setPayments(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isOpen && currentUser) loadPayments();
  }, [isOpen, currentUser?._id]);

  const handleApproveLate = async (id) => {
    await api.post(`/payments/${id}/approve-late`);
    loadPayments();
  };

  const confirmedPayments = payments.filter((p) => p.status === 'CONFIRMED');
  const totalReceived = confirmedPayments.reduce((sum, p) => sum + p.exactAmount, 0);

  return (
    <AnimatePresence>
      {isOpen && currentUser && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#DFD5C7] bg-[#FBF8F3] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E6DDD0] bg-[#7A1631] px-6 py-4 text-white">
              <div>
                <p className="text-[11px] font-semibold tracking-widest text-[#E5C170] uppercase">
                  Photographer Dashboard • Received Payments
                </p>
                <h3 className="font-royal text-xl font-bold">{currentUser.studioName}</h3>
              </div>
              <button
                onClick={onClose}
                className="rounded-full p-1 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Summary Strip */}
            <div className="grid grid-cols-2 gap-4 border-b border-[#E6DDD0] bg-white px-6 py-4 sm:grid-cols-3">
              <div>
                <p className="text-[11px] text-[#6B5E55]">Total Received (Settled)</p>
                <p className="font-royal flex items-center text-2xl font-bold text-emerald-700 tabular-nums">
                  <IndianRupee className="h-4 w-4" />
                  {totalReceived.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#6B5E55]">Confirmed Transactions</p>
                <p className="font-royal text-2xl font-bold text-[#1E1916]">
                  {confirmedPayments.length}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-[11px] text-[#6B5E55]">Logged-in Account</p>
                <p className="mt-1 truncate font-mono text-xs font-semibold text-[#7A1631]">
                  {currentUser.email}
                </p>
              </div>
            </div>

            {/* Simple Received Payments & Transaction ID Table */}
            <div className="flex-1 overflow-y-auto p-6 text-xs">
              {loading && (
                <p className="text-center text-[#6B5E55]">Loading received payments...</p>
              )}

              {!loading && payments.length === 0 && (
                <p className="rounded-xl border border-dashed border-[#D8CEC0] p-6 text-center text-[#6B5E55]">
                  No payment records for {currentUser.studioName} yet.
                </p>
              )}

              {!loading && payments.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-[#DFD5C7] bg-white">
                  <table className="w-full text-left">
                    <thead className="border-b border-[#E6DDD0] bg-[#F6F1E9] text-[11px] font-bold text-[#574B43] uppercase">
                      <tr>
                        <th className="px-4 py-3">Order ID</th>
                        <th className="px-4 py-3">Bank UTR / Txn ID</th>
                        <th className="px-4 py-3">Event & UPI ID</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE7DB]">
                      {payments.map((item) => (
                        <tr key={item._id} className="hover:bg-[#FBF8F3]">
                          <td className="px-4 py-3 font-mono font-bold text-[#1E1916]">
                            {item.referenceCode}
                            <div className="font-sans text-[11px] font-normal text-[#6B5E55]">
                              {item.guestName}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] text-[#7A1631]">
                            {item.utrNumber || '—'}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-[#1E1916]">
                              {item.event?.title || 'Event'}
                            </div>
                            <div className="font-mono text-[11px] text-[#6B5E55]">
                              {item.event?.upiId}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-[#1E1916]">
                            ₹{item.exactAmount.toFixed(2)}
                          </td>
                          <td className="px-4 py-3">
                            {item.status === 'CONFIRMED' && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                                <CheckCircle2 className="h-3 w-3" /> CONFIRMED
                              </span>
                            )}
                            {item.status === 'LATE_PAYMENT_REVIEW' && (
                              <button
                                onClick={() => handleApproveLate(item._id)}
                                className="inline-flex items-center gap-1 rounded-lg bg-amber-700 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-amber-800 cursor-pointer"
                              >
                                <ShieldAlert className="h-3 w-3" /> Approve Late
                              </button>
                            )}
                            {item.status === 'PENDING' && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] font-bold text-stone-700">
                                <Clock className="h-3 w-3" /> PENDING
                              </span>
                            )}
                            {item.status === 'EXPIRED' && (
                              <span className="inline-flex rounded-full bg-red-100 px-2.5 py-0.5 text-[10px] font-bold text-red-800">
                                EXPIRED
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}