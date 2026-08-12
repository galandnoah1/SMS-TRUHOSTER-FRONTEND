// src/layouts/DashBoardLayout.jsx
import { useState } from "react";
import { Outlet } from "react-router-dom";
import SideBar from "./SideBar";
import Navbar from "./Navbar";
import "./DashBoardLayout.css";

export default function DashBoardLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="layout">
      <SideBar />
      <div className={`main-wrap${collapsed ? " collapsed" : ""}`}>
        <Navbar />
        <main className="main-content">
          <Outlet /> 
        </main>
      </div>
    </div>
  );
}