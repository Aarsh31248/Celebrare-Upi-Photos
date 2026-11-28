import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Download,
  ShieldAlert,
  Sparkles,
  Copy,
  Check,
} from 'lucide-react';
import { api, API_BASE } from '../api';

export default function PaymentModal({ intent, event, onClose, onUnlocked }) {
  const [status, setStatus] = useState(intent?.status || 'PENDING');
  const [utrNumber, setUtrNumber] = useState(intent?.utrNumber || '');
  const [unlockedPhotos, setUnlockedPhotos] = useState([]);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [copiedUpi, setCopiedUpi] = useState(false);

  // 1. Live 5-Minute Countdown Timer
  useEffect(() => {
    if (!intent) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStatus(intent.status);
    setUtrNumber(intent.utrNumber || '');
    setUnlockedPhotos([]);

    const updateTimer = () => {
      const diff = Math.max(0, Math.floor((new Date(intent.expiresAt) - Date.now()) / 1000));
      setSecondsLeft(diff);
      if (diff === 0 && status === 'PENDING') {
        setStatus('EXPIRED');
      }
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [intent]);

  // 2. Real-time SSE Stream + Polling Fallback
  useEffect(() => {
    if (!intent?._id) return;

    const eventSource = new EventSource(`${API_BASE}/payments/${intent._id}/stream`);
    eventSource.onmessage = (e) => {
      const payload = JSON.parse(e.data);
      if (payload.status) setStatus(payload.status);
      if (payload.utrNumber) setUtrNumber(payload.utrNumber);
      if (payload.unlockedPhotos) {
        setUnlockedPhotos(payload.unlockedPhotos);
        onUnlocked(payload.unlockedPhotos);
      }
    };

    // Silent polling fallback every 4 seconds (for serverless environments)
    const pollInterval = setInterval(async () => {
      try {
        const { data } = await api.get(`/payments/${intent._id}`);
        if (data.intent.status !== 'PENDING') {
          setStatus(data.intent.status);
          if (data.intent.utrNumber) setUtrNumber(data.intent.utrNumber);
          if (data.unlockedPhotos?.length) {
            setUnlockedPhotos(data.unlockedPhotos);
            onUnlocked(data.unlockedPhotos);
          }
          clearInterval(pollInterval);
        }
      } catch {
        // ignore transient network glitches
      }
    }, 4000);

    return () => {
      eventSource.close();
      clearInterval(pollInterval);
    };
  }, [intent?._id]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(event?.upiId || '');
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleForceExpire = async () => {
    await api.post(`/payments/${intent._id}/force-expire`);
    setSecondsLeft(0);
    setStatus('EXPIRED');
  };

  return (
    <AnimatePresence>
      {intent && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 18 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#DFD5C7] bg-[#FBF8F3] shadow-2xl"
          >
            {/* Top Royal Header */}
            <div className="flex items-center justify-between border-b border-[#E6DDD0] bg-[#7A1631] px-6 py-4 text-white">
              <div>
                <p className="text-[11px] font-semibold tracking-widest text-[#E5C170] uppercase">
                  Direct UPI Checkout • {intent.referenceCode}
                </p>
                <h3 className="font-royal text-xl font-bold">{event.photographer.studioName}</h3>
              </div>
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                className="rounded-full p-1.5 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>

            <div className="p-6">
              <AnimatePresence mode="wait">
                {/* STATE 1: PENDING (Active QR & Countdown) */}
                {status === 'PENDING' && (
                  <motion.div
                    key="pending"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="text-center"
                  >
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-900">
                      <Clock className="h-3.5 w-3.5 animate-pulse text-amber-700" />
                      <span>
                        Valid for <strong className="tabular-nums">{mins}:{secs}</strong>
                      </span>
                    </div>

                    <div className="mb-1 text-xs text-[#6B5E55]">Pay Exact Amount Directly to Photographer</div>
                    <div className="font-royal text-4xl font-bold text-[#1E1916] tabular-nums">
                      ₹{intent.exactAmount.toFixed(2)}
                    </div>
                    {intent.exactAmount !== intent.baseAmount && (
                      <p className="mt-1 text-[11px] font-medium text-[#8C6518]">
                        Includes ₹{(intent.exactAmount - intent.baseAmount).toFixed(2)} unique paise tag to prevent collision
                      </p>
                    )}

                    {/* QR Frame with Royal Gold Pulse Ring */}
                    <div className="relative mx-auto my-5 w-fit">
                      <motion.div
                        animate={{ scale: [1, 1.045, 1], opacity: [0.45, 0.85, 0.45] }}
                        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                        className="pointer-events-none absolute -inset-1.5 rounded-3xl border border-[#B8892D]"
                      />
                      <div className="relative rounded-2xl border-2 border-[#B8892D]/70 bg-white p-4 shadow-md">
                        <QRCodeSVG value={intent.upiUri} size={190} level="M" fgColor="#1E1916" />
                      </div>
                    </div>

                    {/* UPI ID Copy Box */}
                    <div className="mx-auto mb-4 flex max-w-xs items-center justify-between rounded-lg border border-[#DFD5C7] bg-white px-3 py-2 text-xs">
                      <span className="truncate font-mono text-[#3D332D]">{event?.upiId}</span>
                      <motion.button
                        whileTap={{ scale: 0.94 }}
                        onClick={handleCopyUpi}
                        className="ml-2 flex items-center gap-1 font-semibold text-[#7A1631] cursor-pointer"
                      >
                        {copiedUpi ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                      </motion.button>
                    </div>

                    <div className="rounded-xl border border-[#E6DDD0] bg-[#F5EFE6] p-3 text-left text-xs text-[#574B43]">
                      <p className="font-semibold text-[#1E1916]">Listening for bank confirmation...</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed">
                        Open <strong>Bank Email Simulator</strong> in the top bar and click{' '}
                        <strong>"1. Valid Bank Email"</strong> to complete this payment instantly.
                      </p>
                    </div>

                    {/* Demo Helper: Fast-Forward 5-Min Expiry */}
                    <button
                      onClick={handleForceExpire}
                      className="mt-3 text-[11px] font-medium text-[#8C6518] underline hover:text-[#7A1631] cursor-pointer"
                    >
                      Demo Helper: Fast-forward 5-minute timeout
                    </button>
                  </motion.div>
                )}

                {/* STATE 2: CONFIRMED (Unlocked High-Res Downloads!) */}
                {status === 'CONFIRMED' && (
                  <motion.div
                    key="confirmed"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                    className="text-center"
                  >
                    <motion.div
                      initial={{ scale: 0, rotate: -25 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                      className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"
                    >
                      <CheckCircle2 className="h-8 w-8" />
                    </motion.div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-[11px] font-semibold text-emerald-800">
                      <Sparkles className="h-3 w-3" /> Verified via Bank Email
                    </span>
                    <h4 className="font-royal mt-2 text-2xl font-bold text-[#1E1916]">
                      Payment Confirmed!
                    </h4>
                    <p className="mt-1 text-xs text-[#6B5E55]">
                      ₹{intent.exactAmount.toFixed(2)} received • UTR:{' '}
                      <span className="font-mono font-semibold text-[#1E1916]">{utrNumber}</span>
                    </p>

                    <div className="mt-5 space-y-2.5 text-left">
                      <p className="text-xs font-semibold text-[#4A3F38]">
                        Your Unlocked High-Resolution Photos ({unlockedPhotos.length}):
                      </p>
                      {unlockedPhotos.map((photo, idx) => (
                        <motion.div
                          key={photo._id}
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.08 }}
                          className="flex items-center justify-between rounded-xl border border-[#DFD5C7] bg-white p-2.5 shadow-2xs"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={photo.fullResUrl}
                              alt={photo.title}
                              className="h-11 w-11 rounded-lg object-cover"
                            />
                            <div>
                              <p className="text-xs font-semibold text-[#1E1916]">{photo.title}</p>
                              <p className="font-mono text-[11px] text-[#7A1631]">{photo.photoCode}</p>
                            </div>
                          </div>
                          <a
                            href={photo.fullResUrl}
                            target="_blank"
                            rel="noreferrer"
                            download={`${photo.photoCode}.jpg`}
                            className="flex items-center gap-1.5 rounded-lg bg-[#7A1631] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#611026]"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>Download</span>
                          </a>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* STATE 3: EXPIRED (> 5 Minutes) */}
                {status === 'EXPIRED' && (
                  <motion.div
                    key="expired"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="py-4 text-center"
                  >
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-700">
                      <AlertTriangle className="h-8 w-8" />
                    </div>
                    <h4 className="font-royal text-2xl font-bold text-[#1E1916]">Payment Window Expired</h4>
                    <p className="mt-2 text-xs leading-relaxed text-[#6B5E55]">
                      This QR code exceeded the 5-minute validity limit and can no longer auto-unlock photos.
                      Please close and generate a fresh QR code—or test sending a late bank email in the simulator to see how late arrivals are held safely!
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={onClose}
                      className="mt-5 rounded-lg bg-[#7A1631] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      Generate New Payment Request
                    </motion.button>
                  </motion.div>
                )}

                {/* STATE 4: LATE PAYMENT FLAGGED FOR REVIEW */}
                {status === 'LATE_PAYMENT_REVIEW' && (
                  <motion.div
                    key="late"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="py-4 text-center"
                  >
                    <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                      <ShieldAlert className="h-8 w-8" />
                    </div>
                    <h4 className="font-royal text-2xl font-bold text-[#1E1916]">
                      Late Payment Held for Review
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-[#6B5E55]">
                      We received bank confirmation (UTR: <span className="font-mono font-semibold">{utrNumber}</span>) after the 5-minute window closed. To prevent mismatched unlocks, photos remain locked until the photographer approves or refunds the transfer.
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={onClose}
                      className="mt-5 rounded-lg border border-[#D4C7B4] bg-white px-5 py-2 text-xs font-semibold text-[#1E1916] cursor-pointer"
                    >
                      Close Window
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}