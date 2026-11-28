import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Aperture,
  LogIn,
  LogOut,
  CalendarPlus,
  ShieldCheck,
  Camera,
  ReceiptIndianRupee,
  ChevronDown,
  Check,
  MapPin,
  Menu,
  X,
} from "lucide-react";

export default function Navbar({
  events,
  activeSlug,
  currentUser,
  onSelectEvent,
  onOpenAuth,
  onLogout,
  onOpenCreateEvent,
  onOpenSimulator,
  onOpenLedger,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const activeEvent = events.find((ev) => ev.slug === activeSlug) || events[0];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMobileAction = (fn) => {
    setMobileMenuOpen(false);
    fn();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E6DDD0] bg-[#FBF8F3]/95 backdrop-blur-md">
      {/* Main Bar: Single Row across Mobile, Tablet & Desktop */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6 lg:py-3">
        {/* Left: Brand + Event Gallery Dropdown */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3 lg:flex-initial">
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#B8892D]/50 bg-[#7A1631] text-[#FBF8F3] shadow-sm">
              <Aperture className="h-5 w-5 text-[#E5C170]" strokeWidth={1.8} />
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5">
                <span className="font-royal text-xl font-bold tracking-tight text-[#7A1631]">
                  Celebrare
                </span>
                <span className="rounded-full border border-[#B8892D]/40 bg-[#F4ECE0] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#8C6518] uppercase">
                  Direct UPI
                </span>
              </div>
              <p className="text-[11px] text-[#6B5E55]">
                Zero-Gateway Photo Delivery
              </p>
            </div>
          </div>

          {/* Responsive Event Gallery Dropdown */}
          {events.length > 0 && (
            <div
              ref={dropdownRef}
              className="relative min-w-0 flex-1 sm:flex-initial"
            >
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#D4C7B4] bg-white px-2.5 py-1.5 text-left text-xs shadow-2xs transition hover:border-[#7A1631] sm:w-auto sm:px-3 cursor-pointer"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <Camera className="h-3.5 w-3.5 shrink-0 text-[#7A1631]" />
                  <div className="min-w-0 max-w-[165px] sm:max-w-[190px] xl:max-w-[230px]">
                    <p className="truncate font-bold text-[#1E1916]">
                      {activeEvent?.title || "Select Event"}
                    </p>
                    <p className="truncate text-[10px] text-[#6B5E55]">
                      {activeEvent?.photographer?.studioName} • ₹
                      {activeEvent?.pricePerPhoto}
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-[#6B5E55] transition-transform ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                    className="fixed left-3 right-3 mt-2 overflow-hidden rounded-2xl border border-[#DFD5C7] bg-white shadow-xl sm:absolute sm:left-0 sm:right-auto sm:w-96"
                  >
                    <div className="border-b border-[#EFE7DB] bg-[#FBF8F3] px-4 py-2.5 text-[10px] font-bold tracking-wider text-[#8C6518] uppercase">
                      Switch Event Gallery ({events.length})
                    </div>
                    <div className="max-h-72 divide-y divide-[#F4ECE0] overflow-y-auto">
                      {events.map((ev) => {
                        const isSelected = ev.slug === activeSlug;
                        return (
                          <button
                            key={ev._id}
                            type="button"
                            onClick={() => {
                              onSelectEvent(ev.slug);
                              setDropdownOpen(false);
                            }}
                            className={`flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition cursor-pointer ${
                              isSelected ? "bg-[#FBF6EC]" : "hover:bg-[#FBF8F3]"
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-bold text-[#1E1916]">
                                {ev.title}
                              </p>
                              <p className="mt-0.5 text-[11px] font-medium text-[#7A1631]">
                                {ev.photographer?.studioName}
                              </p>
                              <p className="mt-0.5 flex items-center gap-1 text-[10px] text-[#6B5E55]">
                                <MapPin className="h-3 w-3 shrink-0" />
                                <span className="truncate">{ev.location}</span>
                                <span>• ₹{ev.pricePerPhoto}</span>
                              </p>
                            </div>
                            {isSelected && (
                              <Check className="mt-1 h-4 w-4 shrink-0 text-[#7A1631]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Desktop & Tablet Actions (md and above) */}
        <div className="hidden shrink-0 items-center gap-1.5 md:flex">
          {currentUser ? (
            <>
              <button
                onClick={onOpenCreateEvent}
                className="flex items-center gap-1.5 rounded-lg border border-[#D4C7B4] bg-white px-3 py-2 text-xs font-semibold text-[#2E2622] transition hover:border-[#7A1631] hover:text-[#7A1631] cursor-pointer"
              >
                <CalendarPlus className="h-3.5 w-3.5 text-[#B8892D]" />
                <span>Create Event</span>
              </button>

              <button
                onClick={onOpenLedger}
                className="flex items-center gap-1.5 rounded-lg border border-[#D4C7B4] bg-white px-3 py-2 text-xs font-semibold text-[#2E2622] transition hover:border-[#7A1631] hover:text-[#7A1631] cursor-pointer"
              >
                <ReceiptIndianRupee className="h-3.5 w-3.5 text-[#7A1631]" />
                <span>Received Payments</span>
              </button>

              <button
                onClick={onLogout}
                title={`Logout (${currentUser.studioName})`}
                className="flex items-center gap-1.5 rounded-lg border border-[#D4C7B4] bg-[#F4ECE0] px-2.5 py-2 text-xs font-semibold text-[#574B43] transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 rounded-lg border border-[#7A1631] bg-[#7A1631] px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#611026] cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5 text-[#E5C170]" />
              <span>Studio Login / Sign Up</span>
            </button>
          )}

          <button
            onClick={onOpenSimulator}
            className="flex items-center gap-1.5 rounded-lg border border-[#B8892D] bg-[#241B18] px-3 py-2 text-xs font-semibold text-[#F7E7C4] shadow-sm transition hover:bg-[#362823] cursor-pointer"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#E5C170]" />
            <span>Bank Email Simulator</span>
          </button>
        </div>

        {/* Mobile Quick Controls (< md) */}
        <div className="flex shrink-0 items-center gap-1.5 md:hidden">
          <button
            onClick={onOpenSimulator}
            aria-label="Bank Email Simulator"
            className="flex items-center gap-1 rounded-lg border border-[#B8892D] bg-[#241B18] px-2.5 py-2 text-xs font-semibold text-[#F7E7C4] cursor-pointer"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#E5C170]" />
            <span className="hidden xs:inline">Simulator</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label="Toggle Menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4C7B4] bg-white text-[#2E2622] cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile Drawer (< md) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-[#E6DDD0] bg-[#FBF8F3] md:hidden"
          >
            <div className="space-y-2 px-4 py-3 text-xs">
              <div className="pb-1">
                <p className="font-royal text-base font-bold text-[#7A1631]">
                  Celebrare Direct UPI
                </p>
                {currentUser && (
                  <p className="text-[11px] font-medium text-[#6B5E55]">
                    Signed in as {currentUser.studioName}
                  </p>
                )}
              </div>

              {currentUser ? (
                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={() => handleMobileAction(onOpenCreateEvent)}
                    className="flex w-full items-center gap-2 rounded-xl border border-[#D4C7B4] bg-white px-3.5 py-2.5 font-semibold text-[#2E2622] cursor-pointer"
                  >
                    <CalendarPlus className="h-4 w-4 text-[#B8892D]" />
                    <span>Create New Event</span>
                  </button>

                  <button
                    onClick={() => handleMobileAction(onOpenLedger)}
                    className="flex w-full items-center gap-2 rounded-xl border border-[#D4C7B4] bg-white px-3.5 py-2.5 font-semibold text-[#2E2622] cursor-pointer"
                  >
                    <ReceiptIndianRupee className="h-4 w-4 text-[#7A1631]" />
                    <span>Received Payments Dashboard</span>
                  </button>

                  <button
                    onClick={() => handleMobileAction(onOpenSimulator)}
                    className="flex w-full items-center gap-2 rounded-xl border border-[#B8892D] bg-[#241B18] px-3.5 py-2.5 font-semibold text-[#F7E7C4] cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#E5C170]" />
                    <span>Bank Email Simulator</span>
                  </button>

                  <button
                    onClick={() => handleMobileAction(onLogout)}
                    className="flex w-full items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 font-semibold text-red-700 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={() => handleMobileAction(onOpenAuth)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7A1631] px-3.5 py-2.5 font-semibold text-white cursor-pointer"
                  >
                    <LogIn className="h-4 w-4 text-[#E5C170]" />
                    <span>Studio Login / Sign Up</span>
                  </button>

                  <button
                    onClick={() => handleMobileAction(onOpenSimulator)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#B8892D] bg-[#241B18] px-3.5 py-2.5 font-semibold text-[#F7E7C4] cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#E5C170]" />
                    <span>Bank Email Simulator</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
