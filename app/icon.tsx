import { ImageResponse } from "next/og";
import { AppIconArt } from "@/components/brand/app-icon-art";

// Browser tab icon (32) and the manifest icons for Android and desktop installs (192, 512).
export const ICON_SIZES = [32, 192, 512] as const;

export function generateImageMetadata() {
  return ICON_SIZES.map((px) => ({
    id: String(px),
    size: { width: px, height: px },
    contentType: "image/png",
  }));
}

export default async function Icon({ id }: { id: Promise<string> }) {
  const px = Number(await id);
  return new ImageResponse(<AppIconArt size={px} />, { width: px, height: px });
}
