import ThreeBackground from "./ThreeBackground";

function Home() {
  return (
    <div style={{ position: "relative", width: "100%", height: "100vh", background: "#000", overflow: "hidden" }}>

      <ThreeBackground />

      <div style={{
        position: "relative",
        zIndex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        textAlign: "center",
        color: "white",
        padding: "20px",
      }}>
        <h1 style={{
          fontSize: "52px",
          fontWeight: "bold",
          letterSpacing: "4px",
          color: "#00d4ff",
          marginBottom: "16px",
          textShadow: "0 0 30px rgba(0,212,255,0.4)",
        }}>
          ◆ Remote PC Control
        </h1>

        <p style={{
          fontSize: "18px",
          color: "#888",
          marginBottom: "40px",
          maxWidth: "500px",
          lineHeight: "1.7",
        }}>
          Monitor, manage, and control remote machines in real time — securely and efficiently.
        </p>

        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", justifyContent: "center" }}>
          <a href="/login" style={{
            padding: "12px 36px",
            background: "#00d4ff",
            color: "#000",
            borderRadius: "30px",
            fontWeight: "bold",
            fontSize: "15px",
            textDecoration: "none",
          }}>
            Get Started →
          </a>
        </div>

        <div style={{
          display: "flex",
          gap: "24px",
          marginTop: "60px",
          flexWrap: "wrap",
          justifyContent: "center",
        }}>
          {[
            { icon: "🖥", label: "Screen Viewer" },
            { icon: "🎮", label: "Remote Control" },
            { icon: "📁", label: "File Transfer" },
            { icon: "📡", label: "Live Monitoring" },
          ].map(({ icon, label }) => (
            <div key={label} style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid #1e1e2e",
              borderRadius: "12px",
              padding: "18px 28px",
              color: "#666",
              fontSize: "14px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px",
            }}>
              <span style={{ fontSize: "24px" }}>{icon}</span>
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Home