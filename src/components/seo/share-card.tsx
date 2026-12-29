export interface ShareCardProps {
  eyebrow: string;
  title: string;
  description?: string;
  imageSrc: string;
  imageAlt: string;
  footerLeft: string;
  footerRight: string;
  visualFit?: "cover" | "contain";
  titleSize?: number;
}

export function ShareCard({
  eyebrow,
  title,
  description,
  imageSrc,
  imageAlt,
  footerLeft,
  footerRight,
  visualFit = "cover",
  titleSize,
}: ShareCardProps): React.JSX.Element {
  const resolvedTitleSize = titleSize ?? (title.length > 24 ? 54 : 68);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#F5F1E8",
        color: "#191C19",
        padding: "56px 64px",
        fontFamily: "Georgia, serif",
      }}
    >
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <div
          style={{
            width: 500,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontSize: 21,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#174B38",
              fontFamily: "Courier New, monospace",
            }}
          >
            <span style={{ width: 12, height: 12, backgroundColor: "#174B38" }} />
            <span>{eyebrow}</span>
          </div>
          <div
            style={{
              marginTop: 28,
              fontSize: resolvedTitleSize,
              lineHeight: 1.02,
            }}
          >
            {title}
          </div>
          {description ? (
            <div
              style={{
                marginTop: 24,
                fontSize: 25,
                lineHeight: 1.38,
                color: "#65665C",
                fontFamily: "Arial, sans-serif",
              }}
            >
              {description}
            </div>
          ) : null}
        </div>

        <div
          style={{
            flex: 1,
            marginLeft: 48,
            display: "flex",
            overflow: "hidden",
            border: "2px solid #D8D1C5",
            backgroundColor: "#FFFEFA",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- Satori requires a plain img inside ImageResponse */}
          <img
            src={imageSrc}
            alt={imageAlt}
            style={{ width: "100%", height: "100%", objectFit: visualFit }}
          />
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderTop: "2px solid #D8D1C5",
          paddingTop: 20,
          fontSize: 20,
          color: "#65665C",
          fontFamily: "Courier New, monospace",
        }}
      >
        <span>{footerLeft}</span>
        <span>{footerRight}</span>
      </div>
    </div>
  );
}
