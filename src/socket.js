// src/socket.js
import { io } from "socket.io-client";

// Localhost ki jagah apna actual IP use karna behtar hai 
// agar aap browser se access kar rahe hain toh 'localhost' chal jayega
const SOCKET_URL = "http://192.168.0.151:5000"; 

const socket = io(SOCKET_URL, {
  transports: ["websocket"],
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

// Debugging ke liye (console mein check kar lena ki connect hua ya nahi)
socket.on("connect", () => {
  console.log("✅ Socket Connected to Backend: ", socket.id);
});

socket.on("connect_error", (err) => {
  console.error("❌ Socket Connection Error:", err.message);
});

export default socket;