import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";
import socket from "../socket";
import ThreeBackground from "./ThreeBackground";
import ScreenViewer from "./ScreenViewer";
import ControlPanel from "./ControlPanel";
import FileManager from "./FileManager";

function Dashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("devices");
  const [searchIP, setSearchIP] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDevice, setNewDevice] = useState({ name: "", ip: "", status: "online" });
  const [adding, setAdding] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [socketConnected, setSocketConnected] = useState(socket.connected);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/login"); return; }
    fetchDevices();
    const interval = setInterval(() => { fetchDevices(); }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const onConnect = () => setSocketConnected(true);
    const onDisconnect = () => setSocketConnected(false);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    return () => {
      socket.off("device-connected");
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, []);

  const fetchDevices = () => {
    const token = localStorage.getItem("token");
    setLoading(true);
    fetch("http://localhost:5000/devices", {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setDevices(data.devices);
        else setError("Failed to load devices: " + data.message);
        setLoading(false);
      })
      .catch((err) => {
        setError("Error: " + err.message);
        setLoading(false);
      });
  };

  const addDevice = async () => {
    if (!newDevice.name || !newDevice.ip) {
      alert("Please fill in both Device Name and IP Address!");
      return;
    }
    setAdding(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("http://localhost:5000/devices", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: newDevice.name,
          ip: newDevice.ip,
          status: newDevice.status,
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert("✅ Device successfully added");
        setShowAddForm(false);
        setNewDevice({ name: "", ip: "", status: "online" });
        fetchDevices();
      } else {
        alert("❌ Error: " + data.error);
      }
    } catch (err) {
      alert("❌ Server error: " + err.message);
    }
    setAdding(false);
  };

  const deleteDevice = async (id) => {
    if (!window.confirm("Delete this device?")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:5000/devices/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) { fetchDevices(); }
    } catch (err) {
      alert("❌ Error: " + err.message);
    }
  };

  const filteredDevices = devices.filter(
    (device) =>
      ((device.name || "").toLowerCase().includes(searchIP.toLowerCase()) ||
       (device.ip || "").includes(searchIP)) &&
      (statusFilter === "all" || device.status === statusFilter)
  );

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate("/login");
  };

  const connectDevice = (device) => {
    setSelectedDevice(device);
    socket.emit("connect-device", { deviceId: device.id, ip: device.ip });
    setActiveTab("screen");
  };

  const onlineCount = devices.filter((d) => d.status === "online").length;
  const offlineCount = devices.filter((d) => d.status === "offline").length;

  return (
    <div className="dashboard">

      <ThreeBackground />

        <aside className="sidebar">
          <div>
            <div className="logo">
              <span className="logo-mark">◆</span>
              Remote Control
            </div>
            <nav>
              <button className={activeTab === "devices" ? "active" : ""} onClick={() => setActiveTab("devices")}>
                <span className="nav-icon">🖥</span> Devices
              </button>
              <button className={activeTab === "screen" ? "active" : ""} onClick={() => setActiveTab("screen")}>
                <span className="nav-icon">📺</span> Screen
              </button>
              <button className={activeTab === "control" ? "active" : ""} onClick={() => setActiveTab("control")}>
                <span className="nav-icon">🎮</span> Control
              </button>
              <button className={activeTab === "files" ? "active" : ""} onClick={() => setActiveTab("files")}>
                <span className="nav-icon">📁</span> Files
              </button>
            </nav>
          </div>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </aside>

        <main className="content" style={{ paddingBottom: "130px" }}>  {/* ✅ stops content hiding behind footer */}
          <div className="topbar">
            <div className="search-wrap">
              <input
                type="text"
                placeholder="Search IP or device name..."
                value={searchIP}
                onChange={(e) => {
                  setSearchIP(e.target.value);
                  setIsSearching(true);
                }}
              />
              {isSearching && searchIP && (
                <ul className="search-results">
                  {filteredDevices.map(device => (
                    <li key={device.id} onClick={() => {
                      setSearchIP(device.name);
                      setSelectedDevice(device);
                      setIsSearching(false);
                    }}>
                      <span>{device.name}</span>
                      <span className="mono">{device.ip}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="session-pill">
              <span className={`live-dot ${socketConnected ? "on" : "off"}`}></span>
              {socketConnected ? "Live" : "Offline"}
              <span className="session-divider" />
              👤 {localStorage.getItem("username") || "Admin"}
            </div>
          </div>

          <div className="status-strip">
            <button
              className={`status-item ${statusFilter === "online" ? "active" : ""}`}
              onClick={() => setStatusFilter(statusFilter === "online" ? "all" : "online")}
            >
              <span className="status-dot dot-online"></span>
              <span className="status-count">{onlineCount}</span>
              <span className="status-label">Online</span>
            </button>
            <span className="status-divider"></span>
            <button
              className={`status-item ${statusFilter === "offline" ? "active" : ""}`}
              onClick={() => setStatusFilter(statusFilter === "offline" ? "all" : "offline")}
            >
              <span className="status-dot dot-offline"></span>
              <span className="status-count">{offlineCount}</span>
              <span className="status-label">Offline</span>
            </button>
            <span className="status-divider"></span>
            <div className="status-item static">
              <span className="status-dot dot-neutral"></span>
              <span className="status-count">5</span>
              <span className="status-label">Sessions</span>
            </div>
            <span className="status-divider"></span>
            <button
              className={`status-item ${statusFilter === "all" ? "active" : ""}`}
              onClick={() => setStatusFilter("all")}
            >
              <span className="status-dot dot-total"></span>
              <span className="status-count">{devices.length}</span>
              <span className="status-label">Total</span>
            </button>
          </div>

          {activeTab === "devices" && (
            <section className="panel-section">
              <div className="section-header">
                <div className="section-title-group">
                  <h2>Available Devices</h2>
                  {statusFilter !== "all" && (
                    <span className="filter-badge">
                      {statusFilter}
                      <button onClick={() => setStatusFilter("all")} aria-label="Clear filter">✕</button>
                    </span>
                  )}
                </div>
                <button
                  className={showAddForm ? "btn-primary cancel" : "btn-primary"}
                  onClick={() => setShowAddForm(!showAddForm)}
                >
                  {showAddForm ? "✕ Cancel" : "+ Add Device"}
                </button>
              </div>

              {showAddForm && (
                <div className="add-device-form">
                  <input
                    type="text"
                    placeholder="Device name (e.g. Vivek-PC)"
                    value={newDevice.name}
                    onChange={(e) => setNewDevice({ ...newDevice, name: e.target.value })}
                  />
                  <input
                    type="text"
                    className="mono"
                    placeholder="IP address (e.g. 192.168.1.50)"
                    value={newDevice.ip}
                    onChange={(e) => setNewDevice({ ...newDevice, ip: e.target.value })}
                  />
                  <select
                    value={newDevice.status}
                    onChange={(e) => setNewDevice({ ...newDevice, status: e.target.value })}
                  >
                    <option value="online">Online</option>
                    <option value="offline">Offline</option>
                  </select>
                  <button
                    className="btn-confirm"
                    onClick={addDevice}
                    disabled={adding}
                  >
                    {adding ? "Adding…" : "Save Device"}
                  </button>
                </div>
              )}

              {loading && <p className="status-text">Loading devices…</p>}
              {error && <p className="error-text">{error}</p>}

              {!loading && !error && (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Device Name</th>
                        <th>IP Address</th>
                        <th>Status</th>
                        <th>Last Seen</th>
                        <th>Connect</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDevices.length === 0 ? (
                        <tr><td colSpan="7" className="empty-state">No devices found</td></tr>
                      ) : (
                        filteredDevices.map((device, index) => (
                          <tr key={device.id} className={device.status === "online" ? "row-online" : "row-offline"}>
                            <td>{index + 1}</td>
                            <td>{device.name || "Unknown"}</td>
                            <td className="mono">{device.ip || "N/A"}</td>
                            <td>
                              <span className={`status-tag ${device.status === "online" ? "online" : "offline"}`}>
                                <span className="tag-dot"></span>
                                {device.status}
                              </span>
                            </td>
                            <td className="mono dim">{device.last_seen ? new Date(device.last_seen).toLocaleString() : "N/A"}</td>
                            <td>
                              <button className="connect-btn" onClick={() => connectDevice(device)}>
                                Connect
                              </button>
                            </td>
                            <td>
                              <button className="delete-btn" onClick={() => deleteDevice(device.id)} aria-label="Delete device">
                                🗑
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activeTab === "screen" && (
            <section className="panel-section">
              <h2>Remote Screen {selectedDevice ? <span className="dim mono"> — {selectedDevice.name} ({selectedDevice.ip})</span> : ""}</h2>
              <ScreenViewer targetDevice={selectedDevice} />
            </section>
          )}

          {activeTab === "control" && (
            <section className="panel-section"><ControlPanel targetDevice={selectedDevice} /></section>
          )}

          {activeTab === "files" && (
            <section className="panel-section"><FileManager /></section>
          )}
        </main>
      </div>
  );
}

export default Dashboard;