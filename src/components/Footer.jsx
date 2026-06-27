import { useState, useRef, useEffect } from "react";
import "./Footer.css";

function Footer({ withSidebar = false }) {        {/* ✅ NEW prop — true only when rendered alongside the Dashboard sidebar */}
  const [activeTab, setActiveTab] = useState(null);
  const footerRef = useRef(null);

  const handleTab = (tab) => {
    setActiveTab(activeTab === tab ? null : tab);
  };

  // ✅ Close the panel when clicking anywhere outside the footer
  useEffect(() => {
    if (!activeTab) return;

    function handleClickOutside(e) {
      if (footerRef.current && !footerRef.current.contains(e.target)) {
        setActiveTab(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [activeTab]);

  return (
    <footer
      ref={footerRef}
      className={`footer${withSidebar ? " footer--sidebar" : ""}`}
    >  {/* ✅ adds offset class only on Dashboard */}

      {/* About Us Panel — pops upward */}
      {activeTab === "about" && (
        <div className="footer-panel">
          <button
            className="footer-panel-close"
            onClick={() => setActiveTab(null)}
            aria-label="Close"
          >
            ×
          </button>
          <h4>About Us</h4>
          <p>
            Remote Connection is a powerful device management platform designed
            to give you full control over your remote systems — securely,
            instantly, and from anywhere in the world.
          </p>
          <p>
            Our mission is to make remote access simple, reliable, and safe
            for individuals and enterprises alike.
          </p>
          <ul>
            <li>🚀 Fast & encrypted remote sessions</li>
            <li>🔒 Enterprise-grade security</li>
            <li>🌍 Available across all platforms</li>
            <li>📊 Real-time device monitoring</li>
          </ul>
        </div>
      )}

      {/* Support Panel — pops upward */}
      {activeTab === "support" && (
        <div className="footer-panel">
          <button
            className="footer-panel-close"
            onClick={() => setActiveTab(null)}
            aria-label="Close"
          >
            ×
          </button>
          <h4>Support</h4>
          <p>
            Our support team is available Monday to Friday, 9am – 6pm.
            Reach us through any of the channels below.
          </p>
          <ul>
            <li>📧 <a href="mailto:support@remoteconnection.com">support@remoteconnection.com</a></li>
            <li>📞 <a href="tel:+18001234567">+1 800 123 4567</a></li>
            <li>💬 <a href="#">Live Chat (Mon–Fri, 9am–6pm)</a></li>
            <li>📖 <a href="#">Documentation & FAQ</a></li>
            <li>🐛 <a href="#">Report a Bug</a></li>
          </ul>
        </div>
      )}

      <div className="footer-top">
        {/* Brand */}
        <div className="footer-logo">
          <span className="footer-logo-mark">◆</span>
          Remote Connection
        </div>

        {/* Tabs */}
        <div className="footer-tabs">
          <button
            className={`footer-tab ${activeTab === "about" ? "active" : ""}`}
            onClick={() => handleTab("about")}
          >
            👥 About Us
          </button>
          <button
            className={`footer-tab ${activeTab === "support" ? "active" : ""}`}
            onClick={() => handleTab("support")}
          >
            🛠 Support
          </button>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="footer-bottom">
        © 2025 Remote Connection. All rights reserved.
      </div>

    </footer>
  );
}

export default Footer;