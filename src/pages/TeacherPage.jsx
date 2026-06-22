import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import { PlusCircle, Text, Trash, UserPlus } from "lucide-react";
import "./StudentPage.css";
import Modal from "../components/Modal";
import { classroomApi, teacherApi } from "../api/client";
import { subjectApi } from "../api/client";

export default function TeacherPage() {
  const [errors, setErrors] = useState([]);
  const [modal, setModal] = useState(false);

  //Retourne la liste des enseignants
  const [teachers, setTeachers] = useState([]);
  const getTeachers = async () => {
    try {
      const response = await teacherApi.getTeachers();
      const data = response.data;

      if (data.success) {
        setTeachers(data.data);
      } else {
        setErrors((err) => [...err, data]);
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

  //supprimer un enseignant
  const deleteTeacher = async (id) => {
    try {
      const response = await teacherApi.deleteTeacher(id);

      console.log(`Teacher deleted with success`);
      getTeachers();
    } catch (error) {
      console.log(error.message);
    }
  };

  //Retourne la liste des matieres et des classes d'un enseignant
  const [teacherClassrooms, setTeacherClassrooms] = useState([]);
  const getTeacherClassrooms = async (id) => {
    try {
      const response = await teacherApi.getTeacherClassrooms(id);

      if (response.status === 200) {
        setTeacherClassrooms(response.data);
      } else {
        setErrors((err) => [...err, response.data.data]);
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  //Ajouter un enseignant
  const [teacherForm, setTeacherForm] = useState({
    name: "",
    contact: "",
    classroomId: 0,
    subjectId: 0,
  });
  const addTeacher = async () => {
    try {
      const response = await teacherApi.addTeacher(teacherForm);

      if (response.data.success) {
        getTeachers()
      } else {
        setErrors((err) => [...err, response.data.data]);
      }
    } catch (error) {
      setErrors((err) => [...err, error.message]);
    }

    setModal(false)
  }

  //fermer une modale
  const onClose = () => {
    setModal(false);
  };

  //executions a chaque rendu
  useEffect(() => {
    getTeachers();
    getClassrooms();
    getSubjects();
  }, []);

  return (
    <div className="subject-page">
      <header>
        <div>
          <h1 className="page-title">Gestion des enseignants</h1>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <button
            className="btn primary"
            onClick={() => {
              setModal(true);
            }}
          >
            <UserPlus size={15} />
            <span>Ajouter un enseignant</span>
          </button>
        </div>
      </header>

      <main
        style={{
          display: "flex",
          gap: "10px",
        }}
      >
        {teacherClassrooms.length != 0 && (
          <div className="card">
            <div className="card-header">
              <div className="section-tabs">
                <p>
                  <strong>{teacherClassrooms[0].teacher}</strong>
                </p>
              </div>
            </div>
            {
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Matieres</th>
                      <th>Classes</th>
                    </tr>
                  </thead>

                  <tbody>
                    {teacherClassrooms.map((teacher, i) => (
                      <tr key={i}>
                        <td>{teacher.subject}</td>
                        <td>{teacher.classRoom}</td>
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
            <p>Liste des enseignants</p>
          </div>

          <div className="card-body" style={{ paddingBottom: 0 }}>
            <div className="toolbar">
              <select className="toolbar-select">
                <option value="">Filtrer les enseignants par classe</option>
                {}
              </select>

              <button className="btn secondary">Filtrer</button>
            </div>
          </div>

          {teachers.length == 0 ? (
            <EmptyState icon={Text} title="Aucun enseignant trouve" />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Telephone</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {teachers.map((teacher) => (
                    <tr key={teacher.id}>
                      <td onClick={() => getTeacherClassrooms(teacher.id)}
                        style={{cursor: "pointer"}}  
                      >
                        {teacher.name}
                      </td>
                      <td>{teacher.contact}</td>
                      <td
                        style={{
                          display: "flex",
                          gap: "10px",
                          alignItems: "center",
                        }}
                      >
                        <PlusCircle
                          size={15}
                          color="green"
                          style={{
                            cursor: "pointer",
                          }}
                        />
                        <Trash
                          size={15}
                          color="red"
                          style={{
                            cursor: "pointer",
                          }}
                          onClick={() => deleteTeacher(teacher.id)}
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

      <Modal
        title={"Ajouter un enseignant"}
        open={modal}
        onClose={onClose}
        footer={
          <>
            <button className="btn secondary" onClick={() => setModal(false)}>
              Annuler
            </button>
            <button className="btn primary" onClick={() => addTeacher()}>{"Ajouter"}</button>
          </>
        }
      >
        {
          <>
            <div className="form-row">
              <div className="form-group">
                <div className="form-label">Nom de l'enseignant</div>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Nom de l'enseignant"
                  value={teacherForm.name}
                  onChange={(e) => setTeacherForm(prev => ({...prev, name: e.target.value}))}
                />
              </div>
              <div className="form-group">
                <div className="form-label">Numero de Telephone</div>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Numero de telephone de l'enseignant"
                  value={teacherForm.contact}
                  onChange={(e) => setTeacherForm(prev => ({...prev, contact: e.target.value}))}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <div className="form-label">Selectionner la matiere</div>
                <select type="text" className="form-control" value={teacherForm.subjectId}
                  onChange={(e) => setTeacherForm(prev => ({...prev, subjectId: e.target.value}))}
                >
                  <option value="">Matiere</option>
                  {subjects.map((subject) => (
                    <option value={subject.id} key={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <div className="form-label">Selectionner la classe</div>
                <select type="text" className="form-control" value={teacherForm.classroomId}
                  onChange={(e) => setTeacherForm(prev => ({...prev, classroomId: e.target.value}))}
                >
                  <option value="">Classe</option>
                  {classrooms.map((classroom) => (
                    <option value={classroom.id} key={classroom.id}>
                      {classroom.name.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </>
        }
      </Modal>
    </div>
  );
}
