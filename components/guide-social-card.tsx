import { appName } from "@/lib/shared";

export function GuideSocialCard({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: 64,
        background: "#fff",
        color: "#171717",
        borderTop: "12px solid #171717",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ fontSize: 28, fontWeight: 600 }}>{appName}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div
          style={{
            fontSize: title.length > 55 ? 52 : 76,
            fontWeight: 600,
            lineHeight: 1.05,
          }}
        >
          {title}
        </div>
        {description ? (
          <div
            style={{
              maxWidth: 950,
              fontSize: 27,
              lineHeight: 1.35,
              color: "#4a4a4a",
            }}
          >
            {description}
          </div>
        ) : null}
      </div>
      <div
        style={{
          display: "flex",
          paddingTop: 16,
          borderTop: "1px solid #e1e1e1",
          fontSize: 22,
          color: "#666",
        }}
      >
        orcaguide.ru
      </div>
    </div>
  );
}
