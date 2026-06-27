import { useEffect } from "react"
import { io } from "socket.io-client" 
import "./ControlPanel.css"

function ControlPanel() {
  useEffect(() => {
    const socket = io("http://localhost:5000")

    socket.on("control-response", (msg) => {
      console.log("Server:", msg)
    })

    return () => socket.disconnect()
  }, [])

  const sendCommand = (cmd) => {
    const socket = io("http://localhost:5000")
    socket.emit("control-command", cmd)
  }

  return (
    <div className="control-panel">
      <button onClick={() => sendCommand("start-session")}>▶ Start Session</button>
    </div>
  )
}

export default ControlPanel