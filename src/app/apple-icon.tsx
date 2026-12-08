import { ImageResponse } from "next/og";

// Home-screen icon for iOS: the same mini handheld as icon.svg, on a full-bleed square
// (iOS rounds the corners itself).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="180" height="180">
  <rect width="32" height="32" fill="#2A2833"/>
  <rect x="3.5" y="3.5" width="25" height="16" rx="3" fill="#5B3FE8"/>
  <path d="M6.5 6.5 L8.8 11.2 L11.6 14.2 L15.5 15.9 L25.5 16.6" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="4.5" y="23.6" width="8" height="2.8" rx="0.8" fill="#D6F23A"/>
  <rect x="7.1" y="21" width="2.8" height="8" rx="0.8" fill="#D6F23A"/>
  <circle cx="20.2" cy="25" r="2.4" fill="#F3F1FF"/>
  <circle cx="26" cy="25" r="2.4" fill="#8F7CFF"/>
</svg>`;

export default function AppleIcon() {
    return new ImageResponse(
        (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} width={180} height={180} alt="" />
        ),
        size
    );
}
