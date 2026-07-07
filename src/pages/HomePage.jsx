
// import { GraduationCap, History, Layers, School, Users2 } from "lucide-react";
// import { classes, history, students, teachers } from "../data/data";
// import './HomePage.css'

// export default function HomePage() {
//     const statistques = [
//         {
//             icon: Users2,
//             color: "#22C55E",
//             label: "Total eleves",
//             value: students.length
//         },
//         {
//             icon: Layers,
//             color: "#8B5CF6",
//             label: "Classes",
//             value: classes.length
//         },
//         {
//             icon: GraduationCap,
//             color: "#F97316",
//             label: "Enseignants",
//             value: teachers.length
//         },
//     ]

//     return (
//         <div className="home-page">
//             <header>
//                 <div>
//                     <h1 className="page-title">Tableau de bord</h1>
//                     <p className="page-sub">Vue d'ensemble de l'etablissement</p>
//                 </div>
//             </header>


//             <main className="card">
//                 <div className="card-header">
//                     <p
//                         style={{
//                             fontSize: "18px",
//                             fontWeight: "510"
//                         }}
//                     >Statistiques</p>
//                 </div>

//                 <section className="card-body">
//                     <div className="stats-grid">
//                         {
//                             statistques.map(stat => (
//                                 <div className="stat-card" key={stat.label}>
//                                     <stat.icon className="stat-icon" opacity={.35} />
//                                     <div className="stat-info">
//                                         <div className="stat-label">
//                                             {stat.label}
//                                         </div>
//                                         <div className="stat-value">
//                                             {stat.value}
//                                         </div>
//                                     </div>
//                                 </div>))
//                         }
//                     </div>
//                 </section>


//             </main>


//         </div>
//     );
// }
import { GraduationCap, History, Layers, Printer, Users2 } from "lucide-react";
import { classes, history, students, teachers } from "../data/data";
import "./HomePage.css";



const formatDateHeure = (isoDate) => {
  const d = new Date(isoDate);
  return {
    date: d.toLocaleDateString("fr-FR"),
    heure: d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
  };
};

// ---------------------------------------------------------------------------
// Section : historique des impressions de bulletins
// ---------------------------------------------------------------------------
function PrintHistorySection() {
  const items = history || [];

  return (
    <div className="card dashboard-section" style={{marginTop:"20px"}}>
      <div className="card-header">
        <p style={{ fontSize: "18px", fontWeight: 510, display: "flex", alignItems: "center", gap: "8px" }}>
          <Printer size={18} />
          Historique
        </p>
      </div>

      <div className="card-body">
        {items.length === 0 ? (
          <p className="dashboard-empty">Aucune impression de bulletin pour l'instant.</p>
        ) : (
          <div className="history">
            {items.map((item) => {
              return (
                <div className="history-item" key={item.id}>
                  <div>
                    <p>
                      {item.title}
                    </p>
                    <div className="user">
                      <History size={12} />
                      <span>
                       {item.user.nom}
                      </span>
                    </div>
                  </div>

                  <div className="history-time">
                    <span>{item.date}</span>
                    <span>{item.time}</span>
                  </div>
                </div>
              );
            })}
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