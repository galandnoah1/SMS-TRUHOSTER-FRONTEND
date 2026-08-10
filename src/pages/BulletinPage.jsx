import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import { Text, EyeIcon } from "lucide-react";
import "./StudentPage.css";
import {
  bulletinApi,
  classroomApi,
  evaluationApi,
  noteApi,
} from "../api/client";
import BulletinComponent from "../components/BulletinComponent";

export default function BulletinPage() {
  const [errors, setErrors] = useState([]);

  // Sélection classe / évaluation
  const [classrooms, setClassrooms] = useState([]);
  const [classroom, setClassroom] = useState(0);
  const [evaluations, setEvaluations] = useState([]);
  const [evaluationId, setEvaluationId] = useState(0);

  const [view, setView] = useState(false);

  // Élèves de la classe sélectionnée
  const [students, setStudents] = useState([]);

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

  const getEvaluations = async () => {
    try {
      const response = await evaluationApi.getEvaluations();
      setEvaluations(response.data);
    } catch (error) {
      console.log(error.message);
    }
  };

  const getStudents = async (id) => {
    try {
      const response = await classroomApi.getStudents(id);
      setStudents(response.data);
    } catch (error) {
      setErrors((err) => [...err, error.message]);
      console.log(error.message);
    }
  };

  const getStudentNotes = async (evaluationId, studentId) => {
    try {
      const response = await noteApi.getNotes(evaluationId, studentId);
      const data = response.data.data;
      alert(data[0].studentName);
    } catch (error) {
      console.log(error.message);
    }
  };

  const [bulletin, setBulletin] = useState({});

  const getBulletinData = async (studentId, evaluation_id) => {
    try {
      const response = await bulletinApi.getBulletinData(
        studentId,
        evaluation_id,
      );
      const data = response.data;
      setBulletin(data);
      return data;
    } catch (error) {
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
          marginBottom: "30px",
        }}
      >
        <div className="card" style={{ flex: "1" }}>
          <div className="card-header">
            <p>Genération des bulletins</p>

            <div className=" no-print">
              <button
                className="btn primary no-print"
                onClick={() => window.print()}
              >
                Imprimer
              </button>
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
                {classrooms.map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.name.toUpperCase()}
                  </option>
                ))}
              </select>

              <select
                className="toolbar-select"
                value={evaluationId}
                onChange={(e) => setEvaluationId(e.target.value)}
              >
                <option value="0">Choisir une evaluation</option>
                {evaluations.map((evaluation) => (
                  <option value={evaluation.id} key={evaluation.id}>
                    {evaluation.name.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {students.length === 0 ? (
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
                        <EyeIcon
                          size={16}
                          style={{ cursor: "pointer" }}
                          onClick={async () => {
                            const data = await getBulletinData(
                              student.id,
                              evaluationId,
                            );
                            console.log(data); 
                            setView(true);
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {view && (
        <div className="print-area" style={{boxShadow:"0px 0px 5px rgba(0, 0, 0, 0.15)", width:"210mm"}}>
          <div >
            <BulletinComponent
              bulletinDTO={bulletin}
            />
          </div>
        </div>
      )}
    </div>
  );
}
