import { BRAND } from "@/lib/brand";

/**
 * App icon for ImageResponse: an ink square with a rose ring and a checkmark, the "mark done"
 * gesture of the app. Shapes only, so no font is needed. The art stays inside the middle 60%,
 * which keeps it whole when Android crops the icon into a circle (maskable).
 */
export function AppIconArt({ size }: { size: number }) {
  const ring = Math.round(size * 0.52);
  const stroke = Math.max(2, Math.round(size * 0.055));
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: BRAND.ink,
      }}
    >
      <div
        style={{
          width: ring,
          height: ring,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "50%",
          border: `${stroke}px solid ${BRAND.rose}`,
        }}
      >
        <svg width={ring * 0.58} height={ring * 0.58} viewBox="0 0 24 24">
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            fill="none"
            stroke={BRAND.bg}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
