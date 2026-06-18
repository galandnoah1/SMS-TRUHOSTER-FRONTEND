import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import { Text } from "lucide-react";
import "./StudentPage.css";
import { classroomApi, evaluationApi } from "../api/client";
import { subjectApi } from "../api/client";

export default function NotePage() {
  const [errors, setErrors] = useState([]);

  //Remplir les notes de plusieurs eveles en une matiere d'une evaluation precise
  const [noteForm, setNoteForm] = useState({
    evaluationId: 0,
    subjectId: 0,
  });
  const [studentNotes, setStudentNotes] = useState([]);
  const addNotes = async () => {
    try {
    //   const response = await noteApi.addNotes({
    //     ...noteForm,
    //     studentNotes: [...studentNotes],
    //   });

    //   if (response.data.success) {
    //     console.log(`Notes saisis avec succes`);
    console.log(studentNotes);
    console.log(noteForm);
    
    
    //   } else {
    //     console.log(`Erreurs lors de la saisie des notes`);

    //     setErrors((err) => [...err, response.data.data]);
    //   }
    } catch (error) {
      console.log(error.message);
    }
  };

  //Retourne les notes d'un eleve en differentes matieres
  const [selectedStudent, setSelectedStudent] = useState("Noah");
  const [studentNote, setStudentNote] = useState([]);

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

  //retourne la liste des matieres
  const [subjects, setSubjects] = useState([]);
  const [subject, setSubject] = useState("")
  const getSubjects = async () => {
    try {
      const response = await subjectApi.getSubjects();
      if (response.data.success) {
        setSubjects(response.data.data);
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
    getSubjects();
    getEvaluations();
  }, []);

  return (
    <div className="subject-page">
      <header>
        <div>
          <h1 className="page-title">Gestion des notes</h1>
        </div>

        
      </header>

      <main
        style={{
          display: "flex",
          gap: "10px",
        }}
      >
        {studentNote.length != 0 && (
          <div className="card">
            <div className="card-header">
              <div className="section-tabs">
                <p>
                  <strong>{selectedStudent}</strong>
                </p>
              </div>
            </div>
            {
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Matieres</th>
                      <th>Notes</th>
                    </tr>
                  </thead>

                  <tbody>
                    {studentNote.map((note, i) => (
                      <tr key={i}>
                        <td>{note.subject}</td>
                        <td>{note.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            }
          </div>
        )}

        <div
          className="card"
          style={{
            flex: "1",
          }}
        >
          <div className="card-header">
            <p>Remplissage des notes</p>

            <div>
                <button className="btn primary"
                    onClick={() => addNotes()}
                >Remplir</button>
            </div>
          </div>

          <div className="card-body" style={{ paddingBottom: 0 }}>
            <div className="toolbar">
              <select
                className="toolbar-select"
                value={classroom}
                onChange={(e) => {
                getStudents(e.target.value)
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

              <select
                className="toolbar-select"
                value={noteForm.subjectId}
                onChange={(e) =>
                 {
                     setNoteForm((prev) => ({
                    ...prev,
                    subjectId: e.target.value,
                  }))
                 }
                }
              >
                <option value="">Choisir une matiere</option>
                {subjects.map((subject) => (
                  <option value={subject.id} key={subject.id}>
                    {subject.name.toUpperCase()}
                  </option>
                ))}
              </select>

              <select
                className="toolbar-select"
                value={noteForm.evaluationId}
                onChange={(e) =>
                  setNoteForm((prev) => ({
                    ...prev,
                    evaluationId: e.target.value,
                  }))
                }
              >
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
            <EmptyState icon={Text} title="Veuillez choisir une classe" />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Matricule</th>
                    <th>Note</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td style={{fontWeight:"bold"}}>{student.lastname.toUpperCase() + " " + student.firstname.toUpperCase()}</td>
                      <td style={{fontWeight:"bold"}}>{student.matricule.toUpperCase()}</td>
                      <td>
                        <input
                            style={{width: "80px"}}
                          type="text"
                          className="form-control"
                          onInput={(e) =>
                            setStudentNotes((prev) => [
                              ...prev,
                              {
                                studentId: student.id,
                                value_: e.target.value,
                              },
                            ])}
                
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
    </div>
  );
}
