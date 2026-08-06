import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import { Text, PlusCircleIcon, EyeIcon } from "lucide-react";
import "./StudentPage.css";
import {
  bulletinApi,
  classroomApi,
  evaluationApi,
  noteApi,
} from "../api/client";
import { subjectApi } from "../api/client";

export default function NotePage() {
  const [errors, setErrors] = useState([]);

  const [fillNotes, setFillNotes] = useState(true);
  const [isMoyenne, setIsMoyenne] = useState(false);
  const [displayNotes, setDisplayNotes] = useState(false);
  const [isRang, setIsRang] = useState(false);

  //Remplir les notes de plusieurs eveles en une matiere d'une evaluation precise
  const [noteForm, setNoteForm] = useState({
    evaluationId: 0,
    subjectId: 0,
    classroomId: 0,
  });
  const [studentNotes, setStudentNotes] = useState([]);
  const addNotes = async () => {
    try {
      if (noteForm.subjectId == 0) {
        alert("VEUILLEZ CHOISIR UNE MATIERE");
        return;
      }

      if (noteForm.evaluationId == 0) {
        alert("VEUILLEZ CHOISIR UNE EVALUATION");
        return;
      }

      if (studentNotes.length == 0) {
        alert(
          "VEUILLEZ CHOISIR UNE CLASSE ET REMPLIR LES NOTES DE CHAQUE ELEVE",
        );
        return;
      }

      const response = await noteApi.addNotes({
        ...noteForm,
        studentNotes: [...studentNotes],
      });
      console.log(studentNotes);
      console.log(noteForm);

      if (response.data.success) {
        alert(`Notes saisis avec succes`);
      } else {
        alert(`${response.data.error.toUpperCase()}`);

        setErrors((err) => [...err, response.data.data]);
      }
    } catch (error) {
      console.log(error.message);
    }
  };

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

  //afficher les notes
  const [evaluationId, setEvaluationId] = useState(0);
  const [subjectId, setSubjectId] = useState(0);
  const [classroomId, setClassroomId] = useState(0);
  const [notes, setNotes] = useState([]);
  const getStudentNote = async (classroomId, evaluationId, subjectId) => {
    try {
      if (subjectId == 0) {
        alert("VEUILLEZ CHOISIR UNE MATIERE");
        return;
      }

      if (evaluationId == 0) {
        alert("VEUILLEZ CHOISIR UNE EVALUATION");
        return;
      }

      if (classroomId == 0) {
        alert("VEUILLEZ CHOISIR UNE CLASSE");
        return;
      }

      const response = await noteApi.getStudentNote(
        classroomId,
        evaluationId,
        subjectId,
      );

      if (response.status >= 200) {
        setNotes(response.data);
      } else {
        alert(`${response.data.error.toUpperCase()}`);

        setErrors((err) => [...err, response.data]);
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  const calculateAverage = async (studentName, studentId, evaluationId) => {
    try {

      if(evaluationId == 0 || evaluationId == null )
      {
        alert("Veuillez choisir une evaluation")
        return
      }


      const response = await bulletinApi.calculateAverage(
        studentId,
        evaluationId,
      );
      const data = response.data;

      alert(`${studentName} ${data}`);
    } catch (error) {
      console.log(error);
    }
  };

  const setRank = async(studentName,classroomId, evaluationId, studentId)=>{
    try {

        if(evaluationId == 0 || evaluationId == null)
        {
          alert("Veuillez choisir une evaluation")
          return
        }

        const response = await bulletinApi.setRank(classroomId, evaluationId, studentId)

        const data = response.data
        const suffix = data == 1 ? "er" : "eme";
        alert(`${studentName} : ${data}${suffix}`);
      
    } catch (error) {
      console.log(error);
      
    }
  }
  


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

        <div className="btn-bloc" style={{ display: "flex", gap: "10px" }}>
          <button
            className="btn primary"
            onClick={() => {
              setIsMoyenne(false);
              setDisplayNotes(false);
              setFillNotes(true);
            }}
          >
            <PlusCircleIcon size={18} />
            <span>Remplir les notes</span>
          </button>

          <button
            className="btn primary"
            onClick={() => {
              setIsMoyenne(false);
              setFillNotes(false);
              setIsRang(false)
              setDisplayNotes(true);
            }}
          >
            <EyeIcon size={18} />
            <span>Afficher les notes</span>
          </button>

          <button
            className="btn primary"
            onClick={() => {
              setFillNotes(false);
              setDisplayNotes(false);
              setIsRang(false)
              setIsMoyenne(true);
            }}
          >
            <span>Moyenne</span>
          </button>

          
          <button
            className="btn primary"
            onClick={() => {
              setFillNotes(false);
              setDisplayNotes(false);
              setIsMoyenne(false);
              setIsRang(true)
            }}
          >
            <span>Rang</span>
          </button>
        </div>
      </header>

      <main
        style={{
          display: "flex",
          gap: "10px",
        }}
      >
        {fillNotes && (
          <div
            className="card"
            style={{
              flex: "1",
            }}
          >
            <div className="card-header">
              <p>REMPLISSAGE DES NOTES</p>

              <div>
                <button className="btn primary" onClick={() => addNotes()}>
                  Remplir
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
                    setNoteForm((prev) => ({
                      ...prev,
                      classroomId: e.target.value,
                    }));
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
                  onChange={(e) => {
                    setNoteForm((prev) => ({
                      ...prev,
                      subjectId: e.target.value,
                    }));
                  }}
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
              <EmptyState
                icon={Text}
                title="Veuillez choisir une classe, une matiere et une evaluation"
              />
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
                        <td style={{ fontWeight: "bold" }}>
                          {student.lastname.toUpperCase() +
                            " " +
                            student.firstname.toUpperCase()}
                        </td>
                        <td style={{ fontWeight: "bold" }}>
                          {student.matricule.toUpperCase()}
                        </td>
                        <td>
                          <input
                            style={{ width: "80px" }}
                            type="text"
                            className="form-control"
                            onChange={(e) =>
                              setStudentNotes((prev) => {
                                const existing = prev.find(
                                  (note) => note.studentId == student.id,
                                );

                                if (existing) {
                                  return prev.map((v) =>
                                    v.studentId == existing.studentId
                                      ? {
                                          studentId: student.id,
                                          value_: e.target.value,
                                        }
                                      : v,
                                  );
                                }

                                return [
                                  ...prev,
                                  {
                                    studentId: student.id,
                                    value_: e.target.value,
                                  },
                                ];
                              })
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {isMoyenne && (
          <div
            className="card"
            style={{
              flex: "1",
            }}
          >
            <div className="card-header">
              <p>CALCUL DES MOYENNES</p>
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
                  value={evaluationId}
                  onChange={(e) => {
                    setEvaluationId(e.target.value);
                  }}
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
              <EmptyState
                icon={Text}
                title="Choisir une classe et une evaluation"
              />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Action</th>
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
                            
                        <td>
                          <button className="btn"
                            onClick={()=>{
                              calculateAverage(student.lastname.toUpperCase(), student.id, evaluationId)
                            }}
                          >
                            Calculer</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {displayNotes && (
          <div
            className="card"
            style={{
              flex: "1",
            }}
          >
            <div className="card-header">
              <p>AFFICHAGE DES NOTES</p>

              <button
                className="btn primary"
                onClick={() => {
                  getStudentNote(classroomId, evaluationId, subjectId);
                }}
              >
                Afficher
              </button>
            </div>

            <div className="card-body" style={{ paddingBottom: 0 }}>
              <div className="toolbar">
                <select
                  className="toolbar-select"
                  value={classroomId}
                  onChange={(e) => {
                    setClassroomId(e.target.value);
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
                  value={subjectId}
                  onChange={(e) => {
                    setSubjectId(e.target.value);
                  }}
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
                  value={evaluationId}
                  onChange={(e) => setEvaluationId(e.target.value)}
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

            {notes.length == 0 ? (
              <EmptyState
                icon={Text}
                title="Choisir une classe, une matiere et une evaluation"
              />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Evaluation</th>
                      <th>Matieres</th>
                      <th>Classe</th>
                      <th>Note</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {notes.map((note) => (
                      <tr key={note.id}>
                        <td style={{ fontWeight: "bold" }}>
                          {note.studentName.toUpperCase()}
                        </td>
                        <td>{note.evaluation}</td>
                        <td style={{ fontWeight: "bold" }}>{note.subject}</td>
                        <td>{note.classroom}</td>
                        <td>{note.value_}</td>
                        <td>
                          <button className="btn" onClick={() => {}}>
                            Modifier
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {isRang && (
          <div
            className="card"
            style={{
              flex: "1",
            }}
          >
            <div className="card-header">
              <p>CLASSEMENT PAR ORDRE DE MERITE</p>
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
                  value={evaluationId}
                  onChange={(e) => {
                    setEvaluationId(e.target.value);
                  }}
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
              <EmptyState
                icon={Text}
                title="Choisir une classe et une evaluation"
              />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Action</th>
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
                            
                        <td>
                          <button className="btn" 
                            onClick={()=>{
                              
                              setRank(student.lastname.toUpperCase(),classroom, evaluationId, student.id)
                            }}
                          >
                            Definir les rangs</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
