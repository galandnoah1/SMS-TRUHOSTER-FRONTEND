import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import { Text, EyeIcon, FileEdit } from "lucide-react";
import "./StudentPage.css";
import { classroomApi, evaluationApi } from "../api/client";

export default function BulletinPage() {
  const [errors, setErrors] = useState([]);

  //Matieres
  const litteraires = [
    "Langue Francaise",
    "Anglais",
    "Education à la citoyenneté",
    "Litterature",
    "Géographie",
    "Histoire",
    "Philosophie",
  ];

  const scientifiques = [
    "Mathématique",
    "Informatique",
    "SVTEEHB",
    "Physique",
    "Chimie",
  ];

  const pratiques = ["EPS"];

  //Afficher toutes les notes d'un eleve a une evaluation précise
  const [studentId, setStudentId] = useState(0);
  const [evaluationId, setEvaluationId] = useState(0);
  const [view, setView] = useState(true);

  //retourne la liste des salles de classe
  const [classrooms, setClassrooms] = useState([]);
  const getClassrooms = async () => {
    try {
      const response = await classroomApi.getClassrooms();
      if (response.data.success) {
        setClassrooms(response.data.data);
      } else {
        setErrors((err) => [...err, response.data.data]);
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  //retourne la liste des evaluations
  const [evaluations, setEvaluations] = useState([]);
  const getEvaluations = async () => {
    try {
      const response = await evaluationApi.getEvaluations();

      setEvaluations(response.data);
    } catch (error) {
      console.log(error.message);
    }
  };

  //Filtre les eleves par classe
  const [classroom, setClassroom] = useState(0);

  //La liste des eleves pour une classe donnée
  const [students, setStudents] = useState([]);
  const getStudents = async (id) => {
    try {
      const response = await classroomApi.getStudents(id);

      setStudents(response.data);
    } catch (error) {
      setErrors((err) => [...err, error.message]);
      console.log(error.message);
    }
  };

  useEffect(() => {
    getClassrooms();
    getEvaluations();
  }, []);

  return (
    <div className="subject-page">
      <header>
        <div>
          <h1 className="page-title">Gestion des bulletins</h1>
        </div>
      </header>

      <main
        style={{
          display: "flex",
          gap: "10px",
          flexDirection: "column",
        }}
      >
        <div
          className="card"
          style={{
            flex: "1",
          }}
        >
          <div className="card-header">
            <p>Genération des bulletins</p>

            <div>
              <button className="btn primary">Genérer</button>
            </div>
          </div>

          <div className="card-body" style={{ paddingBottom: 0 }}>
            <div className="toolbar">
              <select
                className="toolbar-select"
                value={classroom}
                onChange={(e) => {
                  getStudents(e.target.value);
                  setClassroom(e.target.value);
                }}
              >
                <option value="0">Choisir une classe</option>
                {classrooms.map((classroom) => (
                  <option value={classroom.id} key={classroom.id}>
                    {classroom.name.toUpperCase()}
                  </option>
                ))}
              </select>

              <select className="toolbar-select">
                <option value="">Choisir une evaluation</option>
                {evaluations.map((evaluation) => (
                  <option value={evaluation.id} key={evaluation.id}>
                    {evaluation.name.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {students.length == 0 ? (
            <EmptyState
              icon={Text}
              title="Veuillez choisir une classe et une evaluation"
            />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Voir</th>
                    <th>Modifier</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td style={{ fontWeight: "bold" }}>
                        {student.lastname.toUpperCase() +
                          " " +
                          student.firstname.toUpperCase()}
                      </td>
                      <td style={{ fontWeight: "bold" }}>
                        <EyeIcon size={16} style={{ cursor: "pointer" }} />
                      </td>
                      <td>
                        <FileEdit size={16} style={{ cursor: "pointer" }} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {view && (
          <div
            className="card bulletin"
            style={{
              flex: "1",
            }}
          >
            <div className="table-wrap">
              <table className="table bulletin">
                <thead>
                  <tr>
                    <td colSpan={9} style={{ textAlign: "center" }}>
                      BULLETIN DE NOTES
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={9} style={{ textAlign: "center" }}>
                      CC 1
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={9} style={{ textAlign: "center" }}>
                      ANNEE SCOLAIRE: 2025/2026
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <span>Noms et Prénoms:</span> <span>GALAND NDZOMO</span>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <span>Date et lieu de naissance:</span> <span></span>
                    </td>
                    <td>
                      <span>Adresse:</span> <span></span>
                    </td>
                    <td>
                      <span>Matricule:</span> <span>F30264</span>
                    </td>
                  </tr>

                  <tr>
                    <td>
                      <span>Classe:</span> <span>Tle C</span>
                    </td>
                    <td>
                      <span>Redoublant:</span> <span>Non</span>
                    </td>
                  </tr>
                </thead>

                <tbody>
                  {/*GROUPE LITTERAIRE*/}
                  <tr>
                    <td>DISCIPLINES</td>
                    <td>NOTE/20</td>
                    <td>COEFF</td>
                    <td>NOTE x COEFF</td>
                    <td>APPRECIATION</td>
                    <td>ENSEIGNANT</td>
                  </tr>
                  <tr className="group">
                    <td>GROUPE A : MATIERES LITTERAIRES</td>
                  </tr>

                  {litteraires.map((matiere) => (
                    <tr className="subject-group">
                      <td>{matiere}</td>
                      <td>15</td>
                      <td>7</td>
                      <td>{15 * 7}</td>
                      <td>En Cours D'acquisition</td>
                      <td>M. Eboko</td>
                    </tr>
                  ))}

                  <tr className="subject-group-total">
                    <td></td>
                    <td>Total</td>
                    <td>13</td>
                    <td>402</td>
                    <td>
                      <span>MOY: </span>
                      <span>13/20</span>
                    </td>
                  </tr>

                  {/*GROUPE SCIENTIFIQUE*/}
                  <tr className="group">
                    <td>GROUPE B : MATIERES SCIENTIFIQUES</td>
                  </tr>

                  {scientifiques.map((matiere) => (
                    <tr className="subject-group">
                      <td>{matiere}</td>
                      <td>15</td>
                      <td>7</td>
                      <td>{15 * 7}</td>
                      <td>En Cours D'acquisition</td>
                      <td>M. Eboko</td>
                    </tr>
                  ))}

                  <tr className="subject-group-total">
                    <td></td>
                    <td>Total</td>
                    <td>13</td>
                    <td>402</td>
                    <td>
                      <span>MOY: </span>
                      <span>13/20</span>
                    </td>
                  </tr>

                  {/*GROUPE PRATIQUE*/}
                  <tr className="group">
                    <td>GROUPE C : MATIERES PRATIQUES</td>
                  </tr>

                  {pratiques.map((matiere) => (
                    <tr className="subject-group">
                      <td>{matiere}</td>
                      <td>15</td>
                      <td>7</td>
                      <td>{15 * 7}</td>
                      <td>En Cours D'acquisition</td>
                      <td>M. Eboko</td>
                    </tr>
                  ))}

                  <tr className="subject-group-total">
                    <td></td>
                    <td>Total</td>
                    <td>13</td>
                    <td>402</td>
                    <td>
                      <span>MOY: </span>
                      <span>13/20</span>
                    </td>
                  </tr>
                  {/** Sommes totales */}
                  <tr className="total">
                    <td>DISCIPLINE</td>
                    <td>Total</td>
                    <td>13</td>
                    <td>402</td>
                    <td></td>
                  </tr>

                  {/**Bloc */}
                  <tr>
                    <td>
                      <div className="conduite">
                        <p>Conduite Travail</p>
                        <p>T1</p>
                        <p>Annuel</p>
                      </div>
                    </td>

                    <td colSpan={2} style={{ textAlign: "center" }}>
                      PERFORMANCE DE LA CLASSE
                    </td>

                    <td colSpan={3} style={{ textAlign: "center" }}>
                      TRAVAIL DE L'ELEVE
                    </td>
                  </tr>

                  <tr>
                    <td>
                      <div className="conduite">
                        <p>Retardt. Just(h)</p>
                        <p></p>
                        <p></p>
                      </div>
                    </td>

                    <td>Moy Gene Classe</td>
                    <td>9.78 / 20</td>

                    <td colSpan={2}>Moyenne CC1</td>
                    <td>14</td>
                  </tr>

                  <tr>
                    <td>
                      <div className="conduite">
                        <p>Retardt. Non Just(h)</p>
                        <p></p>
                        <p></p>
                      </div>
                    </td>

                    <td>Moy Du premier</td>
                    <td>15.56 / 20</td>

                    <td colSpan={2}>Moyenne CC2</td>
                    <td>13</td>
                  </tr>

                  <tr>
                    <td>
                      <div className="conduite">
                        <p>Abs Just(h)</p>
                        <p></p>
                        <p></p>
                      </div>
                    </td>

                    <td>Moy Du dernier</td>
                    <td>9.56 / 20</td>

                    <td colSpan={2}>Moyenne 1er Trimestre</td>
                    <td>13</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
