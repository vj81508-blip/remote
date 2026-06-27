import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ControlPanel from './components/ControlPanel'
import ScreenViewer from './components/ScreenViewer'
import Report from './components/Report'
import Login from './components/Login'
import Dashboard from './components/Dashboard'
import Home from './components/Home'
import './App.css'

function App() {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/dashboard'); // ✅ used to give Footer the sidebar-aware offset only here

  return (
    <div className="app">
      <Routes>
        {/* Home — full screen with 3D bg, no Navbar (Footer now renders globally below) */}
        <Route path="/" element={<Home />} />

        {/* Login — full screen, no Navbar (Footer now renders globally below) */}
        <Route path="/login" element={<Login />} />

        {/* Dashboard — has its own sidebar, no Navbar (Footer now renders globally below) */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Other routes — with Navbar */}
        <Route path="/*" element={
          <>
            <Navbar />
            <Routes>
              <Route path="/screen" element={<ScreenViewer />} />
              <Route path="/control" element={<ControlPanel />} />
              <Route path="/report" element={<Report />} />
            </Routes>
          </>
        } />
      </Routes>

      {/* ✅ Footer — renders once, on EVERY page. Gets the sidebar offset only when on /dashboard */}
      <Footer withSidebar={isDashboard} />
    </div>
  )
}

export default App