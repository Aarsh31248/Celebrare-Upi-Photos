import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Calendar,
  IndianRupee,
  BadgeCheck,
  Wallet,
  Settings2,
  Save,
  Copy,
  Check,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import { api } from '../api';

export default function EventHeroBanner({
  activeEvent,
  photos = [],
  isOwner,
  onEventUpdated,
}) {
  const [copied, setCopied] = useState(false);
  const [editingSettings, setEditingSettings] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [deckHovered, setDeckHovered] = useState(false);

  const [settingsForm, setSettingsForm] = useState({
    upiId: activeEvent.upiId || '',
    bankName: activeEvent.bankName || 'HDFC Bank',
    accountLast4: activeEvent.accountLast4 || '',
    pricePerPhoto: activeEvent.pricePerPhoto || 50,
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEditingSettings(false);
    setActiveCardIdx(0);
    setSettingsForm({
      upiId: activeEvent.upiId || '',
      bankName: activeEvent.bankName || 'HDFC Bank',
      accountLast4: activeEvent.accountLast4 || '',
      pricePerPhoto: activeEvent.pricePerPhoto || 50,
    });
  }, [activeEvent._id]);

  const deckPrints = [
    {
      id: 'cover',
      url: activeEvent.coverImage,
      caption: 'COVER • 00',
      tag: 'Featured Frame',
    },
    ...(photos[0]
      ? [
          {
            id: photos[0]._id,
            url: photos[0].previewUrl,
            caption: `${photos[0].photoCode} • PROOF`,
            tag: photos[0].title,
          },
        ]
      : []),
    ...(photos[1]
      ? [
          {
            id: photos[1]._id,
            url: photos[1].previewUrl,
            caption: `${photos[1].photoCode} • PROOF`,
            tag: photos[1].title,
          },
        ]
      : []),
  ];

  const handleCopyVpa = () => {
    if (!activeEvent?.upiId) return;
    navigator.clipboard.writeText(activeEvent.upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSaveEventSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const { data } = await api.patch(
        `/events/${activeEvent._id}/payment-settings`,
        settingsForm
      );
      onEventUpdated(data.event);
      setEditingSettings(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save event payment settings');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <motion.section
      key={activeEvent._id}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-3xl border border-[#D8CBB8] bg-white shadow-md"
    >
      {/* Subtle Architectural Grid Pattern across Right Editorial Panel */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(#D5C5B0 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT (5 cols): Rich Darkroom Contact-Sheet Stage for the Polaroid Deck */}
        <div className="relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#281C19] via-[#1F1513] to-[#341620] px-6 py-7 text-white lg:col-span-5">
          {/* Subtle Blurred Cover Backdrop inside Darkroom Stage */}
          <img
            src={deckPrints[activeCardIdx]?.url || activeEvent.coverImage}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-20 blur-xl transition-all duration-500"
          />

          {/* Top Film Strip Header */}
          <div className="relative z-10 mb-3 flex w-full max-w-[290px] items-center justify-between text-[10px] font-mono tracking-widest text-[#E5C170]/85 uppercase">
            <span>CONTACT SHEET</span>
            <span>{photos.length} FRAMES</span>
          </div>

          {/* Fanned Polaroid Stack */}
          <div
            onMouseEnter={() => setDeckHovered(true)}
            onMouseLeave={() => setDeckHovered(false)}
            className="relative z-10 flex h-56 w-full max-w-[290px] items-center justify-center sm:h-60"
          >
            {deckPrints.map((print, idx) => {
              const relativePos = (idx - activeCardIdx + deckPrints.length) % deckPrints.length;
              const isFront = relativePos === 0;

              const baseAngle = relativePos === 0 ? -2 : relativePos === 1 ? 6 : -7;
              const hoverAngle = relativePos === 0 ? 0 : relativePos === 1 ? 12 : -13;
              const baseX = relativePos === 0 ? 0 : relativePos === 1 ? 14 : -14;
              const hoverX = relativePos === 0 ? 0 : relativePos === 1 ? 32 : -32;
              const baseY = relativePos === 0 ? 0 : relativePos === 1 ? 6 : 8;

              return (
                <motion.button
                  key={print.id}
                  type="button"
                  onClick={() => setActiveCardIdx(idx)}
                  animate={{
                    rotate: deckHovered ? hoverAngle : baseAngle,
                    x: deckHovered ? hoverX : baseX,
                    y: isFront ? -2 : baseY,
                    scale: isFront ? 1 : 0.92,
                    zIndex: deckPrints.length - relativePos,
                  }}
                  whileHover={{ scale: isFront ? 1.03 : 0.96 }}
                  transition={{ type: 'spring', stiffness: 270, damping: 22 }}
                  className="absolute w-56 rounded-2xl border border-[#E6DDD0] bg-white p-2 pb-3 text-left shadow-2xl sm:w-60 cursor-pointer"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#EFE8DD]">
                    <img
                      src={print.url}
                      alt={print.tag}
                      draggable={false}
                      onDragStart={(e) => e.preventDefault()}
                      className="h-full w-full object-cover select-none"
                    />
                    <span className="absolute bottom-2 left-2 rounded bg-black/65 px-2 py-0.5 font-mono text-[9px] font-semibold text-[#F7E7C4] backdrop-blur-xs">
                      {print.caption}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between px-1">
                    <span className="truncate font-royal text-xs font-bold text-[#1E1916]">
                      {print.tag}
                    </span>
                    <span className="text-[9px] font-bold tracking-wider text-[#7A1631] uppercase">
                      {isFront ? 'Active' : 'Flip'}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Deck Controls */}
          {deckPrints.length > 1 && (
            <div className="relative z-10 mt-3 flex items-center gap-2">
              <Layers className="h-3 w-3 text-[#E5C170]" />
              {deckPrints.map((print, idx) => (
                <button
                  key={print.id}
                  type="button"
                  onClick={() => setActiveCardIdx(idx)}
                  aria-label={`View print ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    activeCardIdx === idx
                      ? 'w-5 bg-[#E5C170]'
                      : 'w-1.5 bg-white/35 hover:bg-white/65'
                  }`}
                />
              ))}
              <span className="ml-1 text-[10px] text-[#D7C7BC]">Tap cards to flip</span>
            </div>
          )}
        </div>

        {/* RIGHT (7 cols): Tight Editorial Story + Settlement Ticket */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-[#FFFDF9]/95 via-[#FBF7F0]/95 to-[#F4ECE0]/95 p-6 sm:p-8 lg:col-span-7">
          <div>
            {/* Studio & Bank Badges */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8892D]/50 bg-white px-3 py-1 text-xs font-bold text-[#7A1631] shadow-2xs">
                  <BadgeCheck className="h-3.5 w-3.5 text-[#B8892D]" />
                  {activeEvent.photographer?.studioName}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#DFD5C7] bg-[#F6EFE4] px-3 py-1 font-mono text-[11px] font-semibold text-[#4A3F38]">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                  {activeEvent.bankName} • XX{activeEvent.accountLast4}
                </span>
              </div>

              {isOwner && (
                <button
                  type="button"
                  onClick={() => setEditingSettings((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#7A1631]/35 bg-white px-3 py-1 text-xs font-semibold text-[#7A1631] shadow-2xs transition hover:bg-[#7A1631] hover:text-white cursor-pointer"
                >
                  <Settings2 className="h-3.5 w-3.5" />
                  <span>{editingSettings ? 'Close Settings' : 'Event Payment Settings'}</span>
                </button>
              )}
            </div>

            {/* Event Title */}
            <h1 className="font-royal mt-3.5 text-2xl font-bold leading-snug tracking-tight text-[#1E1916] sm:text-4xl">
              {activeEvent.title}
            </h1>

            {/* Location & Date */}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-medium text-[#6B5E55] sm:text-sm">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#7A1631]" />
                {activeEvent.location}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#7A1631]" />
                {activeEvent.eventDate}
              </span>
            </div>
          </div>

          {/* Perforated Royal UPI Settlement Ticket */}
          <div className="relative mt-5 rounded-2xl border border-[#D8CBB8] bg-white p-4 shadow-xs sm:p-5">
            <span className="absolute -left-2.5 top-1/2 hidden h-5 w-5 -translate-y-1/2 rounded-full border-r border-[#D8CBB8] bg-[#FBF7F0] sm:block" />
            <span className="absolute -right-2.5 top-1/2 hidden h-5 w-5 -translate-y-1/2 rounded-full border-l border-[#D8CBB8] bg-[#F4ECE0] sm:block" />

            <AnimatePresence mode="wait">
              {isOwner && editingSettings ? (
                <motion.form
                  key="edit-settings"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  onSubmit={handleSaveEventSettings}
                  className="space-y-3 text-xs"
                >
                  <p className="font-bold tracking-wider text-[#7A1631] uppercase">
                    Event-Specific Direct UPI & Pricing Settings
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-semibold text-[#574B43]">
                        Event Direct UPI ID
                      </label>
                      <input
                        required
                        value={settingsForm.upiId}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, upiId: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#D8CEC0] bg-[#FBF8F3] px-2.5 py-1.5 font-mono outline-none focus:border-[#7A1631]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-[#574B43]">
                        Price Per Photo (₹)
                      </label>
                      <input
                        required
                        type="number"
                        min={1}
                        value={settingsForm.pricePerPhoto}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, pricePerPhoto: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#D8CEC0] bg-[#FBF8F3] px-2.5 py-1.5 outline-none focus:border-[#7A1631]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold text-[#574B43]">
                        Receiving Bank
                      </label>
                      <select
                        value={settingsForm.bankName}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, bankName: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#D8CEC0] bg-[#FBF8F3] px-2.5 py-1.5 outline-none focus:border-[#7A1631]"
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
                      <label className="mb-1 block font-semibold text-[#574B43]">
                        Account Last 4 Digits
                      </label>
                      <input
                        required
                        maxLength={4}
                        pattern="\d{4}"
                        value={settingsForm.accountLast4}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, accountLast4: e.target.value })
                        }
                        className="w-full rounded-lg border border-[#D8CEC0] bg-[#FBF8F3] px-2.5 py-1.5 font-mono outline-none focus:border-[#7A1631]"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#7A1631] px-4 py-1.5 font-semibold text-white hover:bg-[#611026] disabled:opacity-50 cursor-pointer"
                    >
                      <Save className="h-3.5 w-3.5 text-[#E5C170]" />
                      <span>{savingSettings ? 'Saving...' : 'Save Event Settings'}</span>
                    </button>
                  </div>
                </motion.form>
              ) : (
                <motion.div
                  key="ticket-view"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <motion.div
                      animate={{ rotate: [0, 6, -6, 0] }}
                      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#B8892D]/40 bg-[#7A1631] text-[#E5C170] shadow-xs"
                    >
                      <IndianRupee className="h-5 w-5" />
                    </motion.div>
                    <div>
                      <p className="text-[10px] font-bold tracking-widest text-[#8C6518] uppercase">
                        0% Gateway Commission
                      </p>
                      <p className="font-royal text-2xl font-bold text-[#1E1916]">
                        ₹{activeEvent.pricePerPhoto}{' '}
                        <span className="font-sans text-xs font-normal text-[#6B5E55]">
                          / High-Res Print
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-dashed border-[#DFD5C7] pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
                    <p className="text-[10px] font-semibold tracking-wider text-[#6B5E55] uppercase">
                      Event Direct UPI ID
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <Wallet className="h-3.5 w-3.5 text-[#7A1631]" />
                      <span className="font-mono text-xs font-bold text-[#7A1631]">
                        {activeEvent.upiId}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyVpa}
                        className="inline-flex items-center gap-1 rounded-md border border-[#DFD5C7] bg-[#FBF8F3] px-2 py-0.5 text-[10px] font-semibold text-[#574B43] transition hover:border-[#7A1631] hover:text-[#7A1631] cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-700" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.section>
  );
}