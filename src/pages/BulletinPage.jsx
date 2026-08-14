import { useEffect, useState } from "react";
import { RefreshCw, Printer } from "lucide-react";
import { classroomApi, reportCardApi } from "../api/client";
import "./ReportCardPage.css";
import "./StudentPage.css";
import { useNavigate } from "react-router-dom";
export default function BulletinPage() {
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  const [classrooms, setClassrooms] = useState([]);
  const [selectedClassroomId, setSelectedClassroomId] = useState("");
  const [selectedTrimester, setSelectedTrimester] = useState("");

  const [reportCards, setReportCards] = useState([]);
  const [hasGenerated, setHasGenerated] = useState(false);

  const navigate = useNavigate()


  const [showConfirm, setShowConfirm] = useState(false);

  const TRIMESTERS = ["T1", "T2", "T3"];

  // ============================================
  // APPELS API
  // ============================================
  const getClassrooms = async () => {
    try {
      const response = await classroomApi.getClassrooms();
      setClassrooms(response.data);
    } catch (error) {
      console.error(error);
      setErrors([error.response?.data?.error || "Erreur lors du chargement des classes"]);
    }
  };

  const runGeneration = async () => {
    setLoading(true);
    setErrors([]);

    try {
      const response = await reportCardApi.generateReportCards(selectedClassroomId, selectedTrimester);
      const sorted = [...response.data].sort((a, b) => (a.ranking ?? 0) - (b.ranking ?? 0));

      setReportCards(sorted);
      setHasGenerated(true);
    } catch (error) {
      console.error(error);
      setErrors([error.response?.data?.error || error.message || "Erreur lors de la génération des bulletins"]);
      setHasGenerated(false);
      setReportCards([]);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateClick = () => {
    if (!selectedClassroomId) {
      setErrors(["Veuillez sélectionner une classe"]);
      return;
    }
    if (!selectedTrimester) {
      setErrors(["Veuillez sélectionner un trimestre"]);
      return;
    }

    // Si des bulletins sont déjà affichés pour cette sélection, on demande confirmation
    if (hasGenerated) {
      setShowConfirm(true);
      return;
    }

    runGeneration();
  };

  const confirmRegeneration = () => {
    setShowConfirm(false);
    runGeneration();
  };

  const cancelRegeneration = () => {
    setShowConfirm(false);
  };

  // ============================================
  // GESTIONNAIRES D'ÉVÉNEMENTS
  // ============================================
  const handleClassroomChange = (classroomId) => {
    setSelectedClassroomId(classroomId);
    setHasGenerated(false);
    setReportCards([]);
    setErrors([]);
  };

  const handleTrimesterChange = (trimester) => {
    setSelectedTrimester(trimester);
    setHasGenerated(false);
    setReportCards([]);
    setErrors([]);
  };

 

  const classAverage = reportCards[0]?.overallaverage;
  const firstAverage = reportCards[0]?.firstaverage;
  const lastAverage = reportCards[0]?.lastaverage;

  useEffect(() => {
    getClassrooms();
  }, []);

  return (
    <div className="report-card-page">
      <header>
        <div>
          <h1 className="page-title">Gestion des bulletins</h1>
          <div className="page-sub">
            {hasGenerated ? `${reportCards.length} bulletins générés` : ""}
          </div>
        </div>
      </header>

      <main>
        <div className="card">
          <div className="card-header">
            <p><strong>Générer les bulletins</strong></p>

            <button
              type="button"
              className="btn primary"
              onClick={handleGenerateClick}
              disabled={loading || !selectedClassroomId || !selectedTrimester}
              style={{ alignSelf: "flex-end" }}
            >
              {loading ? (
                "Génération..."
              ) : (
                <>
                  <RefreshCw size={15} />
                  Générer
                </>
              )}
            </button>
          </div>

          <div className="card-body">
            <div className="toolbar">
              <div className="form-group">
                <label className="form-label">Classe *</label>
                <select
                  className="form-control"
                  value={selectedClassroomId}
                  onChange={(e) => handleClassroomChange(e.target.value)}
                >
                  <option value="">Sélectionner une classe</option>
                  {classrooms.map((classroom) => (
                    <option key={classroom.id} value={classroom.id}>
                      {classroom.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Trimestre *</label>
                <select
                  className="form-control"
                  value={selectedTrimester}
                  onChange={(e) => handleTrimesterChange(e.target.value)}
                >
                  <option value="">Sélectionner un trimestre</option>
                  {TRIMESTERS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

           
            {showConfirm && (
              <div
                style={{
                  marginTop: "15px",
                  padding: "12px 15px",
                  background: "#fff3cd",
                  color: "#856404",
                  borderRadius: "4px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "10px",
                }}
              >
                <span>Des bulletins existent déjà pour cette sélection. Les recalculer va écraser les valeurs actuelles.</span>
                <div style={{ display: "flex", gap: "10px" }}>
                  <button type="button" className="btn primary" onClick={confirmRegeneration}>
                    Confirmer
                  </button>
                  <button type="button" className="btn secondary" onClick={cancelRegeneration}>
                    Annuler
                  </button>
                </div>
              </div>
            )}

            {errors.length > 0 && (
              <div
                className="alert alert-danger"
                style={{ marginTop: "15px", padding: "10px", background: "#f8d7da", color: "#721c24", borderRadius: "4px" }}
              >
                {errors.map((error, index) => (
                  <div key={index}>• {typeof error === "string" ? error : error.message || JSON.stringify(error)}</div>
                ))}
              </div>
            )}
          </div>
        </div>

        {hasGenerated && (
          <div className="card" style={{ marginTop: "20px" }}>
            <div className="card-header">
              <div style={{ display: "flex", flexWrap: "wrap", gap: "20px", fontSize: "14px" }}>
                <span><strong>Moyenne de classe :</strong> {classAverage?.toFixed(2) ?? "-"}</span>
                <span><strong>Moyenne du 1er :</strong> {firstAverage?.toFixed(2) ?? "-"}</span>
                <span><strong>Moyenne du dernier :</strong> {lastAverage?.toFixed(2) ?? "-"}</span>
              </div>
            </div>

            <div className="card-body" style={{ padding: "15px" }}>
              <table className="data-table" style={{ width: "100%" }}>
                <thead>
                  <tr>
                    <td style={{fontWeight:"bold"}}>Rang</td>
                    <td style={{fontWeight:"bold"}}>Élève</td>
                    <td style={{fontWeight:"bold"}}>Moyenne</td>
                    <td style={{fontWeight:"bold"}}>Appréciation</td>
                    <td style={{fontWeight:"bold"}}>Action</td>
                  </tr>
                </thead>
                <tbody>
                  {reportCards.map((reportCard) => (
                    <tr key={reportCard.id} style={{cursor:"pointer"}}>
                      <td>{reportCard.ranking}</td>
                      <td>{reportCard.student}</td>
                      <td>{reportCard.average?.toFixed(2)}</td>
                      <td>{reportCard.appreciation}</td>
                      <td 
                      
                      >
                        
                         <button  
                         onClick={()=> {navigate(`/print/${reportCard.id}`)}}
                         style={{
                          display:"flex",
                          alignItems:"center",
                          gap:"5px",
                          cursor:"pointer",
                          color:"var(--green-600)",
                          fontWeight:"bold",
                          background:"transparent"
                        }} className="btn">


                          
                          <span>Consulter</span>
                         </button>

                         
                       
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}