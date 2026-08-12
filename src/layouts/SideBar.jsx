// src/layouts/SideBar.jsx
import {
  Book,
  ClipboardList,
  CreditCard,
  FileText,
  GraduationCap,
  Layers,
  LayoutDashboardIcon,
  LogOut,
  Megaphone,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./SideBar.css";

export default function SideBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState({ role: "ADMIN" }); // Simulé pour l'exemple

  const nav_items = [
    {
      key: "home",
      path: "/",
      icon: LayoutDashboardIcon,
      label: "Accueil",
      section: "MENU",
    },
    {
      key: "students",
      path: "/eleves",
      icon: Users,
      label: "Élèves",
      section: "",
    },
    {
      key: "classes",
      path: "/classes",
      icon: Layers,
      label: "Classes",
      section: "",
    },
    {
      key: "subjects",
      path: "/matieres",
      icon: Book,
      label: "Matières",
      section: "",
    },
    {
      key: "teachers",
      path: "/enseignants",
      icon: GraduationCap,
      label: "Enseignants",
      section: "",
    },
    {
      key: "grades",
      path: "/notes",
      icon: ClipboardList,
      label: "Notes",
      section: "",
    },
    {
      key: "bulletins",
      path: "/bulletins",
      icon: FileText,
      label: "Bulletins",
      section: "",
    },
    {
      key: "scolarite",
      path: "/scolarite",
      icon: CreditCard,
      label: "Scolarité",
      section: "",
    },
    {
      key: "annonces",
      path: "/annonces",
      icon: Megaphone,
      label: "Annonces",
      section: "",
    },
    {
      key: "users",
      path: "/utilisateurs",
      icon: Shield,
      label: "Utilisateurs",
      section: "ADMIN",
    },
    {
      key: "settings",
      path: "/parametres",
      icon: Settings,
      label: "Paramètres",
      section: "ADMIN",
    },
  ];

  const logout = () => {
    // Logique de déconnexion
    setUser(null);
    navigate("/");
  };

  // Vérifier si un chemin est actif
  const isActive = (path) => {
    if (path === "/") {
      return location.pathname === "/" || location.pathname === "/home";
    }
    return location.pathname === path;
  };

  return (
    <div className={`sidebar ${collapsed ? " collapsed" : ""}`}>
      <div className="sibebar-head">
        <div className="sidebar-logo"></div>
        <div className="sidebar-title">
          <span>MD Bilingual College</span>
        </div>
      </div>

      <div className="sidebar-nav">
        {nav_items.map((item) => {
          // Cacher les éléments ADMIN pour les non-admins
          if (item.section === "ADMIN" && user?.role !== "ADMIN") {
            return null;
          }

          return (
            <button
              key={item.key}
              className={`sidebar-item ${isActive(item.path) ? " active" : ""}`}
              onClick={() => navigate(item.path)}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="sidebar-foot">
        <button className="sidebar-item logout" onClick={logout}>
          <LogOut size={18} />
          <span>Déconnexion</span>
        </button>
      </div>
    </div>
  );
}