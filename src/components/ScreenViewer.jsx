import { useEffect, useRef, useState } from "react";
import socket from "../socket";

const SHORTCUTS = [
  { label: "Win+R", keys: ["Meta", "r"] },
  { label: "Alt+Tab", keys: ["Alt", "Tab"] },
  { label: "Ctrl+Alt+Del", keys: ["Control", "Alt", "Delete"] },
  { label: "Alt+F4", keys: ["Alt", "F4"] },
  { label: "Win+D", keys: ["Meta", "d"] },
  { label: "Ctrl+Shift+Esc", keys: ["Control", "Shift", "Escape"] },
  { label: "F5 Refresh", keys: ["F5"] },
];

function ScreenViewer({ targetDevice }) {
  const canvasRef = useRef(null);
  const [streaming, setStreaming] = useState(false);
  const [fileStatus, setFileStatus] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    let lastFrameTime = 0;

    socket.on("screen-frame", (data) => {
      if (!targetDevice || data.ip !== targetDevice.ip) return;
      const now = Date.now();
      if (now < lastFrameTime) return;
      lastFrameTime = now;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
      };
      img.src = `data:image/jpeg;base64,${data.frame}`;
    });

    socket.on("file-status", ({ success, filename, error }) => {
      if (success) setFileStatus(`✅ "${filename}" target PC ke Downloads mein save hua`);
      else setFileStatus(`❌ Error: ${error}`);
      setTimeout(() => setFileStatus(null), 4000);
    });

    return () => {
      socket.off("screen-frame");
      socket.off("file-status");
    };
  }, [targetDevice]);

  useEffect(() => {
    setStreaming(false);
  }, [targetDevice]);

  const startStream = () => {
    if (!targetDevice) return alert("Start by connecting a device from the Devices tab.");
    socket.emit("control-command", { targetIp: targetDevice.ip });
    setStreaming(true);
  };

  const stopStream = () => {
    if (targetDevice) socket.emit("stop-stream", { targetIp: targetDevice.ip });
    setStreaming(false);
  };

  const handleMouseMove = (e) => {
    if (!streaming || !targetDevice) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    socket.emit("mouse-move", { targetIp: targetDevice.ip, x, y });
  };

  const handleClick = () => {
    if (!streaming || !targetDevice) return;
    canvasRef.current?.focus();
    socket.emit("mouse-click", { targetIp: targetDevice.ip, button: "left" });
  };

  const handleContextMenu = (e) => {
    e.preventDefault();
    if (!streaming || !targetDevice) return;
    socket.emit("mouse-click", { targetIp: targetDevice.ip, button: "right" });
  };

  const specialKeys = [
    "Enter", "Backspace", "Tab", "Escape", "Delete",
    "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
    "Shift", "Control", "Alt", "CapsLock",
    "Home", "End", "PageUp", "PageDown",
    "F1","F2","F3","F4","F5","F6","F7","F8","F9","F10","F11","F12"
  ];

  const handleKeyDown = (e) => {
    if (!streaming || !targetDevice) return;
    e.preventDefault();
    const key = e.key;
    if (key.length === 1 || specialKeys.includes(key)) {
      socket.emit("key-press", { targetIp: targetDevice.ip, key });
    }
  };

  const sendCombo = (keys) => {
    if (!targetDevice) return;
    socket.emit("key-combo", { targetIp: targetDevice.ip, keys });
  };

  const sendFile = async (file) => {
    if (!file || !targetDevice) return;
    setFileStatus("📤 Bhej raha hai...");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("targetIp", targetDevice.ip);
    try {
      const res = await fetch("http://localhost:5000/transfer-file", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!data.success) setFileStatus("❌ Server error");
    } catch {
      setFileStatus("❌ Network error");
    }
  };

  const handleFileInput = (e) => sendFile(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) sendFile(file);
  };

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "15px",
      padding: "20px"
    }}>
      <h2 style={{ color: "#00d4ff" }}>📺 Remote Screen Viewer</h2>

      {!targetDevice && (
        <p style={{ color: "#ff4444" }}>⚠️ Start by connecting a device from the Devices tab.</p>
      )}

      <div style={{ display: "flex", gap: "10px" }}>
        <button
          onClick={startStream}
          disabled={streaming || !targetDevice}
          style={{
            padding: "10px 25px",
            background: streaming ? "#555" : "#00ff88",
            color: "#000", border: "none", borderRadius: "8px",
            cursor: streaming ? "not-allowed" : "pointer", fontWeight: "bold"
          }}
        >
          {streaming ? "⏳ Streaming..." : "▶️ Start Stream"}
        </button>
        <button
          onClick={stopStream}
          disabled={!streaming}
          style={{
            padding: "10px 25px",
            background: !streaming ? "#555" : "#ff4444",
            color: "white", border: "none", borderRadius: "8px",
            cursor: !streaming ? "not-allowed" : "pointer", fontWeight: "bold"
          }}
        >
          ⏹ Stop Stream
        </button>
      </div>

      <div style={{
        padding: "8px 20px", borderRadius: "20px",
        background: streaming ? "rgba(0,255,136,0.1)" : "rgba(255,68,68,0.1)",
        border: `1px solid ${streaming ? "#00ff88" : "#ff4444"}`,
        color: streaming ? "#00ff88" : "#ff4444",
      }}>
        {streaming ? "🟢 Live — click on the canvas, then use the keyboard/mouse" : "🔴 Not Connected"}
      </div>

      {/* ✅ Shortcut Buttons — onMouseDown se canvas blur hoga */}
      {streaming && (
        <div style={{
          display: "flex", flexWrap: "wrap", gap: "8px",
          justifyContent: "center", maxWidth: "900px"
        }}>
          {SHORTCUTS.map(({ label, keys }) => (
            <button
              key={label}
              onMouseDown={() => canvasRef.current?.blur()} // ✅ KEY FIX
              onClick={() => sendCombo(keys)}
              style={{
                padding: "6px 14px", fontSize: "12px",
                background: "#1a1a2e", color: "#00d4ff",
                border: "1px solid #00d4ff", borderRadius: "6px",
                cursor: "pointer", fontWeight: "bold",
              }}
            >
              ⌨️ {label}
            </button>
          ))}
        </div>
      )}

      <canvas
        ref={canvasRef}
        tabIndex={0}
        onMouseMove={handleMouseMove}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        onKeyDown={handleKeyDown}
        style={{
          width: "100%",
          maxWidth: "900px",
          borderRadius: "12px",
          border: "2px solid #00d4ff",
          background: "#000",
          display: streaming ? "block" : "none",
          cursor: "default",
          outline: "none"
        }}
      />

      {!streaming && (
        <div style={{
          width: "100%", maxWidth: "900px", minHeight: "400px",
          background: "#000", borderRadius: "12px",
          border: "2px solid #00d4ff",
          display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          <p style={{ color: "#555" }}>▶️ "Press Start Stream."</p>
        </div>
      )}

      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        style={{
          width: "100%", maxWidth: "900px",
          border: `2px dashed ${isDragging ? "#00d4ff" : "#444"}`,
          borderRadius: "12px", padding: "20px",
          textAlign: "center",
          background: isDragging ? "rgba(0,212,255,0.05)" : "#0a0a0a",
          color: "#888", fontSize: "14px",
          transition: "all 0.2s",
        }}
      >
        <div style={{ fontSize: "24px", marginBottom: "8px" }}>📁</div>
        <div>Simply drag and drop the file here, and it will be saved to the Downloads folder on the target PC."</div>
        <div style={{ marginTop: "10px" }}>
          
          <label style={{ color: "#00d4ff", cursor: "pointer", textDecoration: "underline" }}>
            select the file
            <input type="file" onChange={handleFileInput} style={{ display: "none" }} />
          </label>
        </div>
        {fileStatus && (
          <div style={{
            marginTop: "12px", fontWeight: "bold",
            color: fileStatus.startsWith("✅") ? "#00ff88" : "#ff4444"
          }}>
            {fileStatus}
          </div>
        )}
      </div>

    </div>
  );
}

export default ScreenViewer;