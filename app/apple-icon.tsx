import { ImageResponse } from "next/og";
import { AppIconArt } from "@/components/brand/app-icon-art";

// Home screen icon on iPhone and iPad. iOS rounds the corners itself.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(<AppIconArt size={size.width} />, size);
}
