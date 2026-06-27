import { useState, useEffect } from "react"

function Sessions() {
  const [sessions, setSessions] = useState([])

  useEffect(() => {
    setSessions([
      {
        session_id: 1,
        controller_id: 101,
        target_device: 201,
        start_time: "2026-06-09 10:00",
        end_time: "2026-06-09 11:00",
        status: "ended",
        auth_token: "ABC123"
      },
      {
        session_id: 2,
        controller_id: 102,
        target_device: 202,
        start_time: "2026-06-09 12:00",
        end_time: "",
        status: "active",
        auth_token: "XYZ789"
      }
    ])
  }, [])

  return (
    <div className="sessions">
      <h2>Sessions</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Controller</th>
            <th>Target Device</th>
            <th>Start</th>
            <th>End</th>
            <th>Status</th>
            <th>Auth Token</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map(s => (
            <tr key={s.session_id}>
              <td>{s.session_id}</td>
              <td>{s.controller_id}</td>
              <td>{s.target_device}</td>
              <td>{s.start_time}</td>
              <td>{s.end_time || "—"}</td>
              <td>
                <span className={s.status === "active" ? "badge-active" : "badge-ended"}>
                  {s.status}
                </span>
              </td>
              <td>{s.auth_token}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Sessions
