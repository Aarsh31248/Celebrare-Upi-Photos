import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  Lock,
  Unlock,
  Download,
  Eye,
  X,
  Sparkles,
  CheckSquare,
  Square,
} from "lucide-react";
import WatermarkedPreview from "./WatermarkedPreview";

const galleryContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.055, delayChildren: 0.04 },
  },
};

const photoCardVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 270, damping: 24 },
  },
};

export default function PhotoGalleryGrid({
  event,
  photos,
  selectedIds,
  unlockedMap,
  onToggleSelect,
}) {
  const [filter, setFilter] = useState("ALL"); // 'ALL' | 'SELECTED' | 'UNLOCKED'
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  const lockedPhotos = photos.filter((p) => !unlockedMap[p._id]);
  const allLockedSelected =
    lockedPhotos.length > 0 &&
    lockedPhotos.every((p) => selectedIds.includes(p._id));

  const handleToggleAll = () => {
    if (allLockedSelected) {
      lockedPhotos.forEach((p) => {
        if (selectedIds.includes(p._id)) onToggleSelect(p._id);
      });
    } else {
      lockedPhotos.forEach((p) => {
        if (!selectedIds.includes(p._id)) onToggleSelect(p._id);
      });
    }
  };

  const filteredPhotos = photos.filter((photo) => {
    if (filter === "SELECTED") return selectedIds.includes(photo._id);
    if (filter === "UNLOCKED") return Boolean(unlockedMap[photo._id]);
    return true;
  });

  return (
    <>
      {/* Editorial Filter & Batch-Select Toolbar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6DDD0] bg-white/80 px-4 py-2.5 backdrop-blur-xs">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {[
            { id: "ALL", label: `All Frames (${photos.length})` },
            { id: "SELECTED", label: `Selected (${selectedIds.length})` },
            {
              id: "UNLOCKED",
              label: `Unlocked (${photos.filter((p) => unlockedMap[p._id]).length})`,
            },
          ].map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-full px-3.5 py-1.5 font-semibold transition cursor-pointer ${
                  active
                    ? "bg-[#7A1631] text-white shadow-2xs"
                    : "text-[#574B43] hover:bg-[#F4ECE0]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {lockedPhotos.length > 0 && (
          <button
            type="button"
            onClick={handleToggleAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4C7B4] bg-[#FBF8F3] px-3 py-1.5 text-xs font-semibold text-[#2E2622] transition hover:border-[#7A1631] hover:text-[#7A1631] cursor-pointer"
          >
            {allLockedSelected ? (
              <>
                <CheckSquare className="h-3.5 w-3.5 text-[#7A1631]" />
                <span>Clear Selection</span>
              </>
            ) : (
              <>
                <Square className="h-3.5 w-3.5 text-[#8C6518]" />
                <span>Select All ({lockedPhotos.length})</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Empty Filter State */}
      {filteredPhotos.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D8CEC0] bg-white/60 p-12 text-center">
          <p className="font-royal text-xl font-bold text-[#1E1916]">
            No frames in this view yet
          </p>
          <p className="mt-1 text-xs text-[#6B5E55]">
            Switch back to All Frames to browse and select photos from this
            event.
          </p>
          <button
            type="button"
            onClick={() => setFilter("ALL")}
            className="mt-4 rounded-xl bg-[#7A1631] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            Show All Frames
          </button>
        </div>
      ) : (
        /* Editorial Proof Sheet Grid */
        <motion.section
          key={`grid-${event._id}-${filter}`}
          variants={galleryContainerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredPhotos.map((photo) => {
            const isSelected = selectedIds.includes(photo._id);
            const unlockedUrl = unlockedMap[photo._id];

            return (
              <motion.article
                key={photo._id}
                variants={photoCardVariants}
                whileHover={{ y: -5 }}
                transition={{ type: "spring", stiffness: 280, damping: 22 }}
                onClick={() => onToggleSelect(photo._id)}
                className={`group relative flex flex-col overflow-hidden rounded-3xl border bg-white transition-all ${
                  unlockedUrl
                    ? "border-emerald-500/80 ring-2 ring-emerald-500/20 shadow-md"
                    : isSelected
                      ? "border-[#7A1631] ring-2 ring-[#7A1631]/25 shadow-lg cursor-pointer"
                      : "border-[#E2D8C9] hover:border-[#B8892D] shadow-xs hover:shadow-md cursor-pointer"
                }`}
              >
                {/* Frame Container */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1E1916]">
                  {unlockedUrl ? (
                    <img
                      src={unlockedUrl}
                      alt={photo.title}
                      className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <WatermarkedPreview
                      src={photo.previewUrl}
                      alt={photo.title}
                      studioName={event.photographer?.studioName}
                      photoCode={photo.photoCode}
                      className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                    />
                  )}

                  {/* Subtle Bottom & Top Vignette for Readability */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/30 opacity-85 transition-opacity group-hover:opacity-95" />

                  {/* Refined Proof Watermark (Lifts smoothly upon unlock) */}
                  <AnimatePresence>
                    {!unlockedUrl && (
                      <motion.div
                        exit={{ opacity: 0, scale: 1.06 }}
                        transition={{ duration: 0.45 }}
                        className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      >
                        {/* Corner Viewfinder Reticles */}
                        <span className="absolute top-3.5 left-3.5 h-3 w-3 border-t-2 border-l-2 border-white/45" />
                        <span className="absolute top-3.5 right-3.5 h-3 w-3 border-t-2 border-r-2 border-white/45" />
                        <span className="absolute bottom-3.5 left-3.5 h-3 w-3 border-b-2 border-l-2 border-white/45" />
                        <span className="absolute bottom-3.5 right-3.5 h-3 w-3 border-b-2 border-r-2 border-white/45" />

                        {/* Frosted Studio Proof Stamp */}
                        <div className="rotate-[-12deg] rounded-full border border-white/30 bg-black/35 px-4 py-1 text-center backdrop-blur-[2px]">
                          <p className="font-royal text-[11px] font-bold tracking-[0.22em] text-white/90 uppercase">
                            {event.photographer?.studioName}
                          </p>
                          <p className="font-mono text-[8px] tracking-widest text-[#E5C170] uppercase">
                            PROOF • {photo.photoCode}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Top Control Strip */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className="rounded-lg border border-white/15 bg-black/55 px-2.5 py-1 font-mono text-[11px] font-semibold text-white backdrop-blur-md">
                      {photo.photoCode}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {/* Quick Loupe Preview Button */}
                      <button
                        type="button"
                        title="Inspect Frame"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLightboxPhoto(photo);
                        }}
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-white/30 bg-black/45 text-white backdrop-blur-md transition hover:scale-110 hover:bg-[#7A1631] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>

                      {unlockedUrl ? (
                        <span className="flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white shadow-sm">
                          <Unlock className="h-3 w-3" /> HD Unlocked
                        </span>
                      ) : (
                        <motion.div
                          animate={{ scale: isSelected ? [1, 1.15, 1] : 1 }}
                          transition={{ duration: 0.22 }}
                          className={`flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-md transition ${
                            isSelected
                              ? "border-[#E5C170] bg-[#7A1631] text-white shadow-sm"
                              : "border-white/50 bg-black/40 text-white group-hover:border-[#E5C170]"
                          }`}
                        >
                          {isSelected ? (
                            <Check className="h-3.5 w-3.5 text-[#E5C170]" />
                          ) : (
                            <Lock className="h-3 w-3" />
                          )}
                        </motion.div>
                      )}
                    </div>
                  </div>

                  {/* Bottom Price / Status Tag inside Image */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                    <span className="rounded-md bg-black/50 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#F7E7C4] backdrop-blur-xs">
                      {unlockedUrl
                        ? "RAW / HD READY"
                        : `₹${event.pricePerPhoto}`}
                    </span>
                    {isSelected && !unlockedUrl && (
                      <span className="rounded-full bg-[#7A1631] px-2.5 py-0.5 text-[10px] font-bold text-[#E5C170] shadow-xs">
                        In Cart
                      </span>
                    )}
                  </div>
                </div>

                {/* Editorial Caption Footer */}
                <div className="flex flex-1 items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <h3 className="truncate font-royal text-lg font-bold text-[#1E1916]">
                      {photo.title}
                    </h3>
                    <p className="text-[11px] text-[#6B5E55]">
                      {unlockedUrl
                        ? "Watermark removed • Ready to save"
                        : "Tap frame to add to UPI checkout"}
                    </p>
                  </div>

                  {unlockedUrl ? (
                    <a
                      href={unlockedUrl}
                      target="_blank"
                      rel="noreferrer"
                      download={`${photo.photoCode}.jpg`}
                      onClick={(e) => e.stopPropagation()}
                      className="flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-800"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download</span>
                    </a>
                  ) : (
                    <span
                      className={`shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                        isSelected
                          ? "bg-[#7A1631] text-white shadow-2xs"
                          : "border border-[#E2D8C9] bg-[#FBF8F3] text-[#4A3F38] group-hover:border-[#7A1631] group-hover:text-[#7A1631]"
                      }`}
                    >
                      {isSelected ? "Selected" : "Select"}
                    </span>
                  )}
                </div>
              </motion.article>
            );
          })}
        </motion.section>
      )}

      {/* Darkroom Quick-Loupe Lightbox Modal */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxPhoto(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#B8892D]/40 bg-[#1C1614] text-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-xs text-[#E5C170]">
                    {lightboxPhoto.photoCode}
                  </span>
                  <h4 className="font-royal text-lg font-bold">
                    {lightboxPhoto.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(null)}
                  className="rounded-full p-1.5 text-white/75 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative flex max-h-[65vh] items-center justify-center overflow-hidden bg-black">
                {unlockedMap[lightboxPhoto._id] ? (
                  <img
                    src={unlockedMap[lightboxPhoto._id]}
                    alt={lightboxPhoto.title}
                    className="max-h-[65vh] w-auto object-contain"
                  />
                ) : (
                  <WatermarkedPreview
                    src={lightboxPhoto.previewUrl}
                    alt={lightboxPhoto.title}
                    studioName={event.photographer?.studioName}
                    photoCode={lightboxPhoto.photoCode}
                    className="max-h-[65vh] w-auto object-contain"
                  />
                )}
                {!unlockedMap[lightboxPhoto._id] && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <span className="rotate-[-15deg] rounded-full border border-white/30 bg-black/45 px-5 py-1.5 font-royal text-sm font-bold tracking-[0.25em] text-white/90 uppercase backdrop-blur-xs">
                      {event.photographer?.studioName} • PROOF
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#241B18] px-5 py-3.5 text-xs">
                <span className="text-[#C8B9AE]">
                  {unlockedMap[lightboxPhoto._id]
                    ? "Full-resolution file unlocked via Direct UPI"
                    : `High-resolution download unlocks instantly for ₹${event.pricePerPhoto}`}
                </span>

                {unlockedMap[lightboxPhoto._id] ? (
                  <a
                    href={unlockedMap[lightboxPhoto._id]}
                    target="_blank"
                    rel="noreferrer"
                    download={`${lightboxPhoto.photoCode}.jpg`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download HD File</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onToggleSelect(lightboxPhoto._id);
                      setLightboxPhoto(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#7A1631] px-4 py-2 font-bold text-white hover:bg-[#921B3B] cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4 text-[#E5C170]" />
                    <span>
                      {selectedIds.includes(lightboxPhoto._id)
                        ? "Remove from Selection"
                        : `Select Frame (₹${event.pricePerPhoto})`}
                    </span>
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
