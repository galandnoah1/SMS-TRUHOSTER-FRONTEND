
import { GraduationCap, Layers, Printer, User, Users2 } from "lucide-react";

import "./HomePage.css";



import { useEffect, useState } from "react";
import { printHistoryApi } from "../api/client";


// Libellé lisible selon le type d'action
function actionTitle(item) {
  switch (item.action) {
    case "GENERATED":
      return `${item.count} bulletins générés — ${item.classroom} - Trimestre ${item.trimester[1]}`;
    case "PRINTED":
      return `Bulletin de ${item.student} — ${item.classroom} - Trimestre ${item.trimester[1]} - Imprimé ${item.count > 1 ? ` (x${item.count})` : ""}`;
    case "DOWNLOADED":
      return `Bulletin de ${item.student} — ${item.classroom} - Trimestre ${item.trimester[1]} - Téléchargé ${item.count > 1 ? ` (x${item.count})` : ""}`;
    default:
      return "Action inconnue";
  }
}

function formatDate(timestamp) {
  if (!timestamp) return "";
  return new Date(timestamp).toLocaleDateString("fr-FR");
}

function formatTime(timestamp) {
  if (!timestamp) return "";
  return new Date(timestamp).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

 function PrintHistorySection() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const loadHistory = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await printHistoryApi.getAllHistory();
        if (!cancelled) {
          // Tri par date de dernière action décroissante (plus récent en premier)
          const sorted = [...response.data].sort(
            (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
          );
          setItems(sorted);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setError(err.response?.data?.error || "Erreur lors du chargement de l'historique");
          setItems([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadHistory();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="card dashboard-section" style={{ marginTop: "20px" }}>
      <div className="card-header">
        <p style={{ fontSize: "18px", fontWeight: 510, display: "flex", alignItems: "center", gap: "8px" }}>
          <Printer size={18} />
          Historique
        </p>
      </div>

      <div className="card-body">
        {loading && <p className="dashboard-empty">Chargement de l'historique...</p>}

        {!loading && error && (
          <p className="dashboard-empty" style={{ color: "#b91c1c" }}>{error}</p>
        )}

        {!loading && !error && items.length === 0 && (
          <p className="dashboard-empty">Aucune activité pour l'instant.</p>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="history">
            {items.map((item) => (
              <div className="history-item" key={item.id}>
                <div>
                  <p style={{ display: "flex", alignItems: "center", gap: "6px", fontSize:"13px", fontWeight:"500" }}>
                    {actionTitle(item)}
                  </p>
                  <div className="user">
                    <User size={12} />
                    <span>{item.performedBy || "Mme Kamga"}</span>
                  </div>
                </div>

                <div className="history-time">
                  <span>{formatDate(item.updatedAt)}</span>
                  <span>{formatTime(item.updatedAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


export default function HomePage() {
  const statistques = [
    {
      icon: Users2,
      color: "#22C55E",
      label: "Total eleves",
      value: 65,
    },
    {
      icon: Layers,
      color: "#8B5CF6",
      label: "Classes",
      value: 7,
    },
    {
      icon: GraduationCap,
      color: "#F97316",
      label: "Enseignants",
      value: 14,
    },
  ];

  return (
    <div className="home-page">
      <header>
        <div>
          <h1 className="page-title">Tableau de bord</h1>
          <p className="page-sub">Vue d'ensemble de l'etablissement</p>
        </div>
      </header>

      <main className="card">
        <div className="card-header">
          <p
            style={{
              fontSize: "18px",
              fontWeight: "510",
            }}
          >
            Statistiques
          </p>
        </div>

        <section className="card-body">
          <div className="stats-grid">
            {statistques.map((stat) => (
              <div className="stat-card" key={stat.label}>
                <stat.icon className="stat-icon" opacity={0.35} />
                <div className="stat-info">
                  <div className="stat-label">{stat.label}</div>
                  <div className="stat-value">{stat.value}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <div className="dashboard-row">
        <PrintHistorySection />
       
      </div>
    </div>
  );
}