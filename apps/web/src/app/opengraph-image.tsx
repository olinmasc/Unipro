import { ImageResponse } from "next/og";

export const alt =
  "Unipro Fasteners Pvt. Ltd. — Precision. Reliability. Engineering.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F5F3EE",
          color: "#242522",
          padding: "64px 72px",
          borderTop: "10px solid #E87532",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "2px solid #242522",
            paddingBottom: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                backgroundColor: "#242522",
                color: "#F5F3EE",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: "22px",
                letterSpacing: "-0.04em",
              }}
            >
              UF
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "22px",
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                }}
              >
                UNIPRO FASTENERS PVT. LTD.
              </span>
              <span
                style={{
                  fontSize: "14px",
                  color: "#575953",
                  letterSpacing: "0.08em",
                }}
              >
                INDUSTRIAL FASTENERS MANUFACTURING · EST. 2000
              </span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#242522",
              color: "#F5F3EE",
              padding: "10px 18px",
              fontSize: "15px",
              fontWeight: 600,
              letterSpacing: "0.06em",
            }}
          >
            VASAI EAST · INDIA
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 800,
              lineHeight: 1.04,
              letterSpacing: "-0.03em",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Precision. Reliability.</span>
            <span style={{ color: "#B84E12" }}>Engineering.</span>
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "#4A4C46",
              maxWidth: "900px",
              lineHeight: 1.4,
            }}
          >
            Stainless steel and high tensile cold-forged fasteners · M3 × 8 to
            M16 × 150 plant envelope · Interactive 3D engineering inspection
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #C8C9C3",
            paddingTop: "22px",
            fontSize: "17px",
            color: "#575953",
          }}
        >
          <span>8 Core Fastener Families · Custom Engineering Drawings</span>
          <span style={{ color: "#242522", fontWeight: 700 }}>
            +91 93236 18548
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
