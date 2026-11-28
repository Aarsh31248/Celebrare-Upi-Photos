import { useEffect, useRef } from 'react';

export default function WatermarkedPreview({
  src,
  alt,
  studioName,
  photoCode,
  className = '',
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !src) return;
    const ctx = canvas.getContext('2d');

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;

    img.onload = () => {
      canvas.width = img.naturalWidth || 800;
      canvas.height = img.naturalHeight || 600;

      // 1. Draw the base low-res preview image
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // 2. Subtle dark vignette for watermark legibility
      ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 3. Burn diagonal repeating studio watermark directly into canvas pixels
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((-24 * Math.PI) / 180);

      const fontSize = Math.max(18, Math.round(canvas.width * 0.042));
      ctx.font = `700 ${fontSize}px Georgia, serif`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.textAlign = 'center';

      const stamp = `${(studioName || 'CELEBRARE').toUpperCase()} • ${photoCode || 'PROOF'}`;
      const stepY = fontSize * 3.4;

      for (let y = -canvas.height; y <= canvas.height; y += stepY) {
        ctx.fillText(stamp, 0, y);
      }
      ctx.restore();
    };
  }, [src, studioName, photoCode]);

  return (
    <canvas
      ref={canvasRef}
      aria-label={alt}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      className={`select-none ${className}`}
    />
  );
}