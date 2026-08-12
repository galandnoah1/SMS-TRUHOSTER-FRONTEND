// src/layouts/Navbar.jsx
import { User2Icon } from "lucide-react";
import "./Navbar.css";

export default function Navbar() {
  return (
    <header className="navbar">
      <p
        style={{
          fontSize: "14px",
          fontWeight: "550",
          color: "var(--text)",
        }}
      >
        {new Date().toDateString()}
      </p>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "15px",
          cursor: "pointer",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "15px",
          }}
        >
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              <User2Icon />
            </div>
            <div className="sidebar-user-info">
              <span>Mme Kamga</span>
              <span>Secrétaire</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}