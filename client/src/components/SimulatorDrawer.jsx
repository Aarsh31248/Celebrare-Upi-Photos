import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShieldCheck,
  ShieldX,
  Send,
  CopyCheck,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { api, WEBHOOK_SECRET } from '../api';

export default function SimulatorDrawer({
  isOpen,
  onClose,
  activeIntent,
  activeEvent,
  onUnlocked,
}) {
  const [logs, setLogs] = useState([]);
  const [lastUtr, setLastUtr] = useState('632819482710');
  const [sending, setSending] = useState(false);
  const [banner, setBanner] = useState(null);

  const syncContext = async () => {
    try {
      const logsRes = await api.get('/webhooks/audit-logs');
      setLogs(logsRes.data);

      const lastAccepted = logsRes.data.find(
        (l) => l.verdict === 'ACCEPTED' && l.extractedUtr
      );
      if (lastAccepted) setLastUtr(lastAccepted.extractedUtr);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setBanner(null);
      syncContext();
    }
  }, [isOpen, activeEvent?._id, activeIntent?._id]);

  const amountToUse = activeIntent?.exactAmount || activeEvent?.pricePerPhoto || 50;

  const fireWebhook = async (mode) => {
    if (!activeEvent) return;
    setSending(true);
    setBanner(null);

    try {
      if (mode === 'LATE' && activeIntent && activeIntent.status === 'PENDING') {
        await api.post(`/payments/${activeIntent._id}/force-expire`);
      }

      const freshUtr = String(Math.floor(100000000000 + Math.random() * 900000000000));
      const utrToSend = mode === 'DUPLICATE' ? lastUtr : freshUtr;
      if (mode !== 'DUPLICATE') setLastUtr(freshUtr);

      const isUntrusted = mode === 'UNTRUSTED';
      const payload = {
        senderEmail: isUntrusted
          ? 'alerts@hdfc-secure-verify.xyz'
          : `alerts@${activeEvent.trustedSenderDomain}`,
        authResults: isUntrusted
          ? 'mx.google.com; spf=fail; dkim=fail; dmarc=fail'
          : 'mx.google.com; spf=pass; dkim=pass; dmarc=pass',
        subject: `Credit Alert: Rs. ${amountToUse.toFixed(2)} credited to A/c XX${activeEvent.accountLast4}`,
        body: `Dear Customer, Rs. ${amountToUse.toFixed(
          2
        )} has been credited to your account XX${activeEvent.accountLast4} via UPI from guest@okaxis. UPI Ref No ${utrToSend}.`,
      };

      const { data } = await api.post('/webhooks/bank-email', payload, {
        headers: { 'x-webhook-secret': WEBHOOK_SECRET },
      });

      if (data.status === 'ACCEPTED' && onUnlocked) {
        if (data.unlockedPhotos?.length) {
          onUnlocked(data.unlockedPhotos);
        } else if (activeIntent?._id) {
          const intentRes = await api.get(`/payments/${activeIntent._id}`);
          if (intentRes.data.unlockedPhotos?.length) {
            onUnlocked(intentRes.data.unlockedPhotos);
          }
        }
      }

      const isLateFlag = data.status === 'FLAGGED_LATE';
      setBanner({
        type: isLateFlag ? 'warning' : 'success',
        text: `${data.status}: ${data.log?.reason || 'Processed'}`,
      });
    } catch (err) {
      const resData = err.response?.data;
      setBanner({
        type: 'error',
        text: `${resData?.status || 'REJECTED'}: ${resData?.reason || err.message}`,
      });
    } finally {
      setSending(false);
      await syncContext();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="flex h-full w-full max-w-lg flex-col border-l border-[#DFD5C7] bg-[#FBF8F3] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#3A2D28] bg-[#241B18] px-6 py-4 text-[#FBF8F3]">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[#E5C170]" />
                <div>
                  <h3 className="font-royal text-xl font-bold">
                    Cloudflare Email Worker Simulator
                  </h3>
                  <p className="text-[11px] text-[#C8B9AE]">
                    Simulates forwarded bank emails hitting POST /api/webhooks/bank-email
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-full p-1 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {/* Target Event Payment Context Card */}
              <div className="rounded-xl border border-[#DFD5C7] bg-white p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#6B5E55]">Event Receiving Bank</span>
                  <span className="rounded bg-[#F4ECE0] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7A1631]">
                    {activeEvent?.bankName} • XX{activeEvent?.accountLast4}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-[#F0E9DF] pt-2">
                  <span className="font-semibold text-[#6B5E55]">Target Checkout Request</span>
                  <span className="font-mono text-sm font-bold text-[#1E1916]">
                    ₹{amountToUse.toFixed(2)}{' '}
                    {activeIntent ? `(${activeIntent.referenceCode})` : '(No open checkout)'}
                  </span>
                </div>
              </div>

              {/* 4 One-Click Test Scenarios */}
              <div>
                <p className="mb-2.5 text-xs font-bold tracking-wider text-[#574B43] uppercase">
                  1-Click Assignment Test Scenarios
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    disabled={sending || !activeIntent}
                    onClick={() => fireWebhook('VALID')}
                    className="flex items-center gap-2 rounded-xl border border-emerald-700 bg-emerald-700 px-3.5 py-3 text-left text-xs font-semibold text-white shadow-xs hover:bg-emerald-800 disabled:opacity-45 cursor-pointer"
                  >
                    <Send className="h-4 w-4 shrink-0" />
                    <div>
                      <div>1. Valid Bank Email</div>
                      <div className="text-[10px] font-normal opacity-85">
                        {activeIntent
                          ? `Credits ${activeIntent.referenceCode}`
                          : 'Open a QR checkout first'}
                      </div>
                    </div>
                  </button>

                  <button
                    disabled={sending}
                    onClick={() => fireWebhook('UNTRUSTED')}
                    className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-3 text-left text-xs font-semibold text-red-900 hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                  >
                    <ShieldX className="h-4 w-4 shrink-0 text-red-700" />
                    <div>
                      <div>2. Spoofed / Fake Email</div>
                      <div className="text-[10px] font-normal text-red-700">
                        Fake domain & DKIM fail
                      </div>
                    </div>
                  </button>

                  <button
                    disabled={sending}
                    onClick={() => fireWebhook('DUPLICATE')}
                    className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-left text-xs font-semibold text-amber-950 hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
                  >
                    <CopyCheck className="h-4 w-4 shrink-0 text-amber-700" />
                    <div>
                      <div>3. Duplicate UTR Replay</div>
                      <div className="text-[10px] font-normal text-amber-800">
                        Reuses UTR {lastUtr}
                      </div>
                    </div>
                  </button>

                  <button
                    disabled={sending || !activeIntent}
                    onClick={() => fireWebhook('LATE')}
                    className="flex items-center gap-2 rounded-xl border border-[#D4C7B4] bg-white px-3.5 py-3 text-left text-xs font-semibold text-[#2E2622] hover:border-[#7A1631] disabled:opacity-45 cursor-pointer"
                  >
                    <Clock className="h-4 w-4 shrink-0 text-[#7A1631]" />
                    <div>
                      <div>4. Late Arrival (&gt;5m)</div>
                      <div className="text-[10px] font-normal text-[#6B5E55]">
                        {activeIntent ? 'Auto-expires & flags late' : 'Open a QR checkout first'}
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {banner && (
                <div
                  className={`rounded-xl border px-4 py-3 text-xs font-medium ${
                    banner.type === 'success'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : banner.type === 'warning'
                      ? 'border-amber-300 bg-amber-50 text-amber-950'
                      : 'border-red-300 bg-red-50 text-red-900'
                  }`}
                >
                  {banner.text}
                </div>
              )}

              {/* Security & Verification Audit Logs */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-bold tracking-wider text-[#574B43] uppercase">
                    Live Webhook Security Audit Log
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        localStorage.removeItem('celebrare_unlocked_photos');
                        window.location.reload();
                      }}
                      className="text-[11px] font-semibold text-[#6B5E55] underline hover:text-[#7A1631] cursor-pointer"
                    >
                      Reset Locks
                    </button>
                    <button
                      onClick={syncContext}
                      className="flex items-center gap-1 text-[11px] font-semibold text-[#7A1631] cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" /> Refresh
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {logs.length === 0 && (
                    <p className="rounded-xl border border-dashed border-[#D8CEC0] p-4 text-center text-xs text-[#6B5E55]">
                      No emails processed yet. Trigger a scenario above to inspect security checks.
                    </p>
                  )}
                  {logs.map((log) => {
                    const isAccepted = log.verdict === 'ACCEPTED';
                    const isLate = log.verdict === 'FLAGGED_LATE';
                    return (
                      <div
                        key={log._id}
                        className="rounded-xl border border-[#E6DDD0] bg-white p-3 text-xs shadow-2xs"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isAccepted
                                ? 'bg-emerald-100 text-emerald-800'
                                : isLate
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {log.verdict}
                          </span>
                          <span className="font-mono text-[10px] text-[#7B6E65]">
                            {new Date(log.createdAt).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[#2E2622]">{log.reason}</p>
                        {log.senderEmail && (
                          <p className="mt-1 font-mono text-[10px] text-[#7B6E65]">
                            From: {log.senderEmail}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}