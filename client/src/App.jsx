import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QrCode, ShieldCheck, MailCheck, Clock } from "lucide-react";
import { api } from "./api";
import Navbar from "./components/Navbar";
import EventHeroBanner from "./components/EventHeroBanner";
import PhotoGalleryGrid from "./components/PhotoGalleryGrid";
import AuthModal from "./components/AuthModal";
import PaymentModal from "./components/PaymentModal";
import OnboardModal from "./components/OnboardModal";
import SimulatorDrawer from "./components/SimulatorDrawer";
import StudioLedgerModal from "./components/StudioLedgerModal";

export default function App() {
  const [events, setEvents] = useState([]);
  const [activeSlug, setActiveSlug] = useState("");
  const [activeEvent, setActiveEvent] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [guestName, setGuestName] = useState("");
  const [creatingPayment, setCreatingPayment] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [unlockedMap, setUnlockedMap] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("celebrare_unlocked_photos") || "{}",
      );
    } catch {
      return {};
    }
  });

  // Modals & Drawers
  const [activeIntent, setActiveIntent] = useState(null);
  const [lastIntent, setLastIntent] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isOnboardOpen, setIsOnboardOpen] = useState(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [isLedgerOpen, setIsLedgerOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("celebrare_auth_token");
    if (!token) return;
    api
      .get("/auth/me")
      .then(({ data }) => setCurrentUser(data.photographer))
      .catch(() => localStorage.removeItem("celebrare_auth_token"));
  }, []);

  const loadEvents = async (preferredSlug) => {
    try {
      const { data } = await api.get("/events");
      setEvents(data);
      if (data.length > 0) {
        const targetSlug = preferredSlug || activeSlug || data[0].slug;
        setActiveSlug(targetSlug);
      }
    } catch (err) {
      console.error("Failed to load events:", err);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadEvents();
  }, []);

  useEffect(() => {
    if (!activeSlug) return;
    const fetchEventGallery = async () => {
      try {
        const { data } = await api.get(`/events/${activeSlug}`);
        setActiveEvent(data.event);
        setPhotos(data.photos);
        setSelectedIds([]);
        setActiveIntent(null);
        setLastIntent(null);
      } catch (err) {
        console.error("Failed to load gallery:", err);
      }
    };
    fetchEventGallery();
  }, [activeSlug]);

  const handleLogout = () => {
    localStorage.removeItem("celebrare_auth_token");
    setCurrentUser(null);
  };

  const toggleSelectPhoto = (photoId) => {
    if (unlockedMap[photoId]) return;
    setSelectedIds((prev) =>
      prev.includes(photoId)
        ? prev.filter((id) => id !== photoId)
        : [...prev, photoId],
    );
  };

  const handleCheckout = async () => {
    if (!activeEvent || selectedIds.length === 0) return;
    setCreatingPayment(true);
    try {
      const { data } = await api.post("/payments/create", {
        eventId: activeEvent._id,
        photoIds: selectedIds,
        guestName,
      });
      setActiveIntent(data);
      setLastIntent(data);
    } catch (err) {
      alert(err.response?.data?.message || "Could not create payment request");
    } finally {
      setCreatingPayment(false);
    }
  };

  const handlePhotosUnlocked = (unlockedList) => {
    setUnlockedMap((prev) => {
      const updated = { ...prev };
      unlockedList.forEach((p) => {
        updated[p._id] = p.fullResUrl;
      });
      localStorage.setItem(
        "celebrare_unlocked_photos",
        JSON.stringify(updated),
      );
      return updated;
    });
    setSelectedIds([]);
  };

  const totalAmount = activeEvent
    ? selectedIds.length * activeEvent.pricePerPhoto
    : 0;
  const unlockedCount = photos.filter((p) =>
    Boolean(unlockedMap[p._id]),
  ).length;
  const isEventOwner =
    Boolean(currentUser && activeEvent?.photographer?._id) &&
    currentUser._id === activeEvent.photographer._id;

  return (
    <div className="min-h-screen bg-[#FBF8F3] pb-28 text-[#1E1916]">
      <Navbar
        events={events}
        activeSlug={activeSlug}
        currentUser={currentUser}
        onSelectEvent={(slug) => setActiveSlug(slug)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onOpenCreateEvent={() => setIsOnboardOpen(true)}
        onOpenSimulator={() => setIsSimulatorOpen(true)}
        onOpenLedger={() => setIsLedgerOpen(true)}
      />

      {activeEvent && (
        <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-8 sm:pt-10">
          <AnimatePresence mode="wait">
            <EventHeroBanner
              key={activeEvent._id}
              activeEvent={activeEvent}
              photos={photos}
              isOwner={isEventOwner}
              onEventUpdated={(updatedEvent) => {
                setActiveEvent(updatedEvent);
                setEvents((prev) =>
                  prev.map((ev) =>
                    ev._id === updatedEvent._id ? updatedEvent : ev,
                  ),
                );
              }}
            />
          </AnimatePresence>

          {/* Gallery Header */}
          <div className="mt-8 mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-royal text-2xl font-bold text-[#1E1916] sm:text-3xl">
                Event Photo Gallery
              </h2>
              <p className="text-xs text-[#6B5E55]">
                Tap photos to select. Watermarks lift automatically upon bank
                email verification.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="rounded-full border border-[#DFD5C7] bg-white px-3 py-1.5 font-medium text-[#4A3F38]">
                Selected: <strong>{selectedIds.length}</strong>
              </span>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-medium text-emerald-800">
                Unlocked: <strong>{unlockedCount}</strong>
              </span>
            </div>
          </div>

          <PhotoGalleryGrid
            event={activeEvent}
            photos={photos}
            selectedIds={selectedIds}
            unlockedMap={unlockedMap}
            onToggleSelect={toggleSelectPhoto}
          />

          {/* Engineering & Trust Architecture Footer Strip */}
          <section className="mt-14 rounded-3xl border border-[#DFD5C7] bg-white p-6 sm:p-8">
            <p className="text-[11px] font-bold tracking-widest text-[#8C6518] uppercase">
              Zero-Gateway Trust & Reconciliation Pipeline
            </p>
            <h3 className="font-royal mt-1 text-2xl font-bold text-[#1E1916]">
              How Celebrare Verifies Direct UPI Payments
            </h3>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#EAE0D2] bg-[#FBF8F3] p-4">
                <MailCheck className="h-5 w-5 text-[#7A1631]" />
                <h4 className="mt-2 text-xs font-bold text-[#1E1916]">
                  1. Cloudflare Email Routing
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#6B5E55]">
                  Photographer bank credit alerts auto-forward to a Cloudflare
                  Email Worker, which parses headers and POSTs signed payloads
                  to our backend.
                </p>
              </div>
              <div className="rounded-2xl border border-[#EAE0D2] bg-[#FBF8F3] p-4">
                <ShieldCheck className="h-5 w-5 text-[#7A1631]" />
                <h4 className="mt-2 text-xs font-bold text-[#1E1916]">
                  2. SPF/DKIM & UTR Deduplication
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#6B5E55]">
                  Only emails passing SPF & DKIM from official bank domains are
                  accepted. Each 12-digit UTR is locked with a unique index to
                  block replay attacks.
                </p>
              </div>
              <div className="rounded-2xl border border-[#EAE0D2] bg-[#FBF8F3] p-4">
                <Clock className="h-5 w-5 text-[#7A1631]" />
                <h4 className="mt-2 text-xs font-bold text-[#1E1916]">
                  3. Paise Tagging & 5-Min Window
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-[#6B5E55]">
                  Concurrent checkouts receive unique paise offsets (₹100.01 vs
                  ₹100.02). Transfers arriving after 5 minutes are held for
                  photographer approval.
                </p>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Floating Bottom Royal Checkout Bar */}
      <AnimatePresence>
        {selectedIds.length > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-3xl rounded-2xl border border-[#B8892D]/60 bg-[#241B18] p-4 text-white shadow-2xl sm:px-6"
          >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs text-[#E5C170]">
                  {selectedIds.length}{" "}
                  {selectedIds.length === 1 ? "Photo" : "Photos"} Selected •{" "}
                  {activeEvent?.photographer?.studioName}
                </p>
                <p className="font-royal text-2xl font-bold tabular-nums">
                  Total: ₹{totalAmount.toFixed(2)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="text"
                  placeholder="Your Name (optional)"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-white/50 outline-none focus:border-[#E5C170] sm:w-44"
                />
                <button
                  onClick={handleCheckout}
                  disabled={creatingPayment}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7A1631] px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-[#921B3B] disabled:opacity-50 sm:w-auto cursor-pointer"
                >
                  <QrCode className="h-4 w-4 text-[#E5C170]" />
                  <span>
                    {creatingPayment
                      ? "Generating QR..."
                      : `Pay ₹${totalAmount} via UPI`}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals & Drawers */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={(photographer) => setCurrentUser(photographer)}
      />

      <PaymentModal
        intent={activeIntent}
        event={activeEvent}
        onClose={() => setActiveIntent(null)}
        onUnlocked={handlePhotosUnlocked}
      />

      <OnboardModal
        isOpen={isOnboardOpen}
        onClose={() => setIsOnboardOpen(false)}
        onCreated={(newSlug) => loadEvents(newSlug)}
      />

      <SimulatorDrawer
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
        activeIntent={activeIntent || lastIntent}
        activeEvent={activeEvent}
        onUnlocked={handlePhotosUnlocked}
      />

      <StudioLedgerModal
        isOpen={isLedgerOpen}
        onClose={() => setIsLedgerOpen(false)}
        currentUser={currentUser}
      />
    </div>
  );
}
