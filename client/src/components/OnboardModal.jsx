import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CalendarPlus, CheckCircle2 } from 'lucide-react';
import { api } from '../api';

export default function OnboardModal({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState({
    title: '',
    location: 'Jaipur, Rajasthan',
    eventDate: 'December 12, 2026',
    pricePerPhoto: 50,
    upiId: '',
    bankName: 'HDFC Bank',
    accountLast4: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/events', form);
      onCreated(data.event.slug);
      setForm({
        title: '',
        location: 'Jaipur, Rajasthan',
        eventDate: 'December 12, 2026',
        pricePerPhoto: 50,
        upiId: '',
        bankName: 'HDFC Bank',
        accountLast4: '',
      });
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#DFD5C7] bg-[#FBF8F3] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E6DDD0] bg-[#7A1631] px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <CalendarPlus className="h-5 w-5 text-[#E5C170]" />
                <h3 className="font-royal text-xl font-bold">
                  Create Event & Payment Settings
                </h3>
              </div>
              <button
                onClick={onClose}
                className="rounded-full p-1 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6 text-sm">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#574B43]">
                  Event Gallery Title
                </label>
                <input
                  required
                  placeholder="e.g. Udaipur Royal Wedding 2026"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg border border-[#D8CEC0] bg-white px-3 py-2 outline-none focus:border-[#7A1631]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#574B43]">
                    Venue / City
                  </label>
                  <input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CEC0] bg-white px-3 py-2 outline-none focus:border-[#7A1631]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#574B43]">
                    Event Date
                  </label>
                  <input
                    required
                    value={form.eventDate}
                    onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                    className="w-full rounded-lg border border-[#D8CEC0] bg-white px-3 py-2 outline-none focus:border-[#7A1631]"
                  />
                </div>
              </div>

              <div className="border-t border-[#E6DDD0] pt-3">
                <p className="mb-2 text-[11px] font-bold tracking-wider text-[#8C6518] uppercase">
                  Event-Specific Direct UPI Settings
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#574B43]">
                      Event Direct UPI ID
                    </label>
                    <input
                      required
                      placeholder="studio.event@okhdfcbank"
                      value={form.upiId}
                      onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                      className="w-full rounded-lg border border-[#D8CEC0] bg-white px-3 py-2 font-mono text-xs outline-none focus:border-[#7A1631]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#574B43]">
                      ₹ / Photo
                    </label>
                    <input
                      required
                      type="number"
                      min={1}
                      value={form.pricePerPhoto}
                      onChange={(e) => setForm({ ...form, pricePerPhoto: e.target.value })}
                      className="w-full rounded-lg border border-[#D8CEC0] bg-white px-3 py-2 outline-none focus:border-[#7A1631]"
                    />
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#574B43]">
                      Receiving Bank
                    </label>
                    <select
                      value={form.bankName}
                      onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                      className="w-full rounded-lg border border-[#D8CEC0] bg-white px-3 py-2 outline-none focus:border-[#7A1631]"
                    >
                      <option>HDFC Bank</option>
                      <option>ICICI Bank</option>
                      <option>State Bank of India</option>
                      <option>Axis Bank</option>
                      <option>Kotak Mahindra Bank</option>
                      <option>Punjab National Bank</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#574B43]">
                      Account Last 4 Digits
                    </label>
                    <input
                      required
                      maxLength={4}
                      pattern="\d{4}"
                      placeholder="e.g. 4821"
                      value={form.accountLast4}
                      onChange={(e) => setForm({ ...form, accountLast4: e.target.value })}
                      className="w-full rounded-lg border border-[#D8CEC0] bg-white px-3 py-2 font-mono outline-none focus:border-[#7A1631]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-[#D8CEC0] bg-white px-4 py-2 text-xs font-semibold text-[#574B43] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-1.5 rounded-lg bg-[#7A1631] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#611026] disabled:opacity-50 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#E5C170]" />
                  <span>{loading ? 'Creating...' : 'Create Event Gallery'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}