import React, { useEffect, useState } from "react";

function Devices() {
  const [devices, setDevices] = useState([]);

  useEffect(() => {
    // Backend se devices fetch karo
    fetch("http://localhost:5000/devices")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setDevices(data.devices);
        }
      })
      .catch((err) => console.error("Error fetching devices:", err));
  }, []);

  return (
    <div>
      <h2>Connected Devices</h2>
      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>ID</th>
            <th>Device Name</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {devices.map((device) => (
            <tr key={device.id}>
              <td>{device.id}</td>
              <td>{device.name}</td>
              <td>
                {device.status === "online" ? (
                  <span style={{ color: "green" }}>Online</span>
                ) : (
                  <span style={{ color: "red" }}>Offline</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Devices;
