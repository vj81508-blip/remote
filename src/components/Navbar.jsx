import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useNavigate } from "react-router-dom"

function Navbar() {
  const { isLoggedIn, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/") // redirect to Home
  }

  return (
    <nav className="navbar">
      <h2>Remote PC Control</h2>
      <ul className="nav-links">
        <li><Link to="/">Home</Link></li>

        {/* Show Login if not logged in */}
        {!isLoggedIn && <li><Link to="/login">Login</Link></li>}

        {/* Show protected links if logged in */}
        {isLoggedIn && (
          <>
            <li><Link to="/screen">Screen Viewer</Link></li>
            <li><Link to="/control">Control Panel</Link></li>
            <li><Link to="/report">Report</Link></li>
            <li><Link to="/dashboard">Dashboard</Link></li> {/* ✅ new link */}
            <li><button onClick={handleLogout}>Logout</button></li>
          </>
        )}
      </ul>
    </nav>
  )
}

export default Navbar
