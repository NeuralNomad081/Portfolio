import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

/** Shared 1200x630 social card: dark backdrop, violet accent, pixel handheld mark. */
export function ogCard({ eyebrow, title, footer }: { eyebrow: string; title: string; footer: string }) {
    const long = title.length > 60;
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: 72,
                    background: "linear-gradient(135deg, #0a0e1b 0%, #232c66 100%)",
                    color: "#F3F1FF",
                    fontFamily: "sans-serif",
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                    <div
                        style={{
                            width: 64,
                            height: 64,
                            borderRadius: 16,
                            background: "#5B3FE8",
                            color: "#D6F23A",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 30,
                            fontWeight: 800,
                        }}
                    >
                        SP
                    </div>
                    <div style={{ fontSize: 30, color: "#8F7CFF", fontWeight: 600 }}>{eyebrow}</div>
                </div>
                <div style={{ fontSize: long ? 58 : 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, maxWidth: 1050 }}>
                    {title}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 28 }}>
                    <div style={{ color: "#c9d1f2" }}>{footer}</div>
                    <div style={{ color: "#D6F23A", fontWeight: 700 }}>shashwatai.me</div>
                </div>
            </div>
        ),
        ogSize
    );
}
