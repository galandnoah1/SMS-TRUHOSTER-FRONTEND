import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import { PlusCircle, Text, Trash, UserPlus } from "lucide-react";
import "./StudentPage.css"
import Modal from "../components/Modal";
import { classroomApi, teacherApi } from "../api/client";
import { subjectApi } from "../api/client";


export default function TeacherPage() {

  const [errors, setErrors] = useState([])
  const [modal, setModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [teachers, setTeachers] = useState([])

  const [form, setForm] = useState({
    name: "",
    contact: "",
    subjectId: "",
    classroomId: ""
  })


  const getTeachers = async () => {
    try {
      const response = await teacherApi.getTeachers();
      const data = response.data

      if (data.success) {
        setTeachers(data.data)
      } else {
        setErrors(err => [...err, data])
      }
    } catch (error) {
      console.log(error.message);

    }
  }

  const getSubjects = async () => {
    try {
      const response = await subjectApi.getSubjects();
      const data = response.data

      if (data.success) {
        setSubjects(data.data)
      } else {
        setErrors(err => [...err, data])
      }
    } catch (error) {
      console.log(error.message);

    }
  }

  const getClassrooms = async () => {
    try {
      const response = await classroomApi.getClassrooms();
      const data = response.data

      if (data.success) {
        setClassrooms(data.data)
      } else {
        setErrors(err => [...err, data])
      }
    } catch (error) {
      console.log(error.message);

    }
  }


  const [subjects, setSubjects] = useState([])
  const [classrooms, setClassrooms] = useState([])



  const onClose = () => {
    setModal(false)
    setForm({ name: "", contact: "", subjectId: "", classroomId: "" })
  }

  const handleChange = (field) => (e) => {
    setForm(f => ({ ...f, [field]: e.target.value }))
  }

  const addTeacher = async () => {

    if (!form.name.trim() || !form.contact.trim() || !form.subjectId || !form.classroomId) {
      setErrors(err => [...err, { message: "Veuillez remplir tous les champs" }])
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        name: form.name,
        contact: form.contact,
        subjectId: form.subjectId,
        classroomId: form.classroomId
      }

      const response = await teacherApi.addTeacher(payload)
      const data = response.data

      if (data.success) {
        setTeachers(t => [...t, data.data])
        onClose()
      } else {
        setErrors(err => [...err, data])
      }
    } catch (error) {
      console.log(error.message);
      setErrors(err => [...err, { message: error.message }])
    } finally {
      setSubmitting(false)
    }
  }


  useEffect(() => {
    getTeachers()
    getSubjects()
    getClassrooms()
  }, [])

  return (
    <div className="subject-page">
      <header>
        <div>
          <h1 className="page-title">
            Gestion des enseignants
          </h1>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px"
          }}
        >
          <button
            className="btn primary"
            onClick={() => { setModal(true) }}
          >
            <UserPlus size={15} />
            <span>Ajouter un enseignant</span>
          </button>
        </div>
      </header>

      <main style={{
        display: "flex",
        gap: "10px"
      }}>
        {/* <div className="card">
          <div className="card-header">
            <div className="section-tabs">
              <p><strong>M. Eboko</strong></p>
            </div>
          </div>
          {
            (<div className="table-wrap">

              <table className="table">
                <thead>
                  <tr>

                    <th>Matieres</th>
                    <th>Classes</th>
                  </tr>
                </thead>

                <tbody>
                  {
                    teachers.map((teacher, i) => (<tr key={teacher.id}>
                      <td>
                        {i + 1}
                      </td>
                      <td>
                        {teacher.name}
                      </td>

                    </tr>))
                  }
                </tbody>
              </table>

            </div>)
          }

        </div> */}

        <div className="card"
          style={{
            flex: "1"
          }}
        >
          <div className="card-header">
            <p>Liste des enseignants</p>
          </div>

          <div className="card-body"
            style={{ paddingBottom: 0 }}
          >

            <div className="toolbar">

              {/* <select
                className="toolbar-select"

              >
                <option value="">Filtrer les enseignants par classe</option>
                {

                }
              </select>

              <button className="btn secondary">
                Filtrer
              </button> */}
            </div>
          </div>

          {
            teachers.length == 0
              ?
              (<EmptyState
                icon={Text}
                title="Aucun enseignant trouve"

              />)
              :
              (<div className="table-wrap">

                <table className="table">
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Telephone</th>
                      <th>Classe</th>
                      <th>Matiere</th>
                    </tr>
                  </thead>

                  <tbody>
                    {
                      teachers.map((teacher) => (<tr key={teacher.id}>

                        <td>
                          {teacher.name}
                        </td>
                        <td>
                          {teacher.contact}
                        </td>
                        <td>
                          {teacher.classroomList[0].classRoom}
                        </td>
                        <td>
                          {teacher.classroomList[0].subject}
                        </td>
                      </tr>))
                    }
                  </tbody>
                </table>

              </div>)
          }

        </div>
      </main>




      <Modal
        title={"Ajouter un enseignant"}
        open={modal}
        onClose={onClose}
        footer={
          <>
            <button
              className="btn secondary"
              onClick={onClose}
            >
              Annuler
            </button>
            <button className="btn primary"
              onClick={addTeacher}
              disabled={submitting}
            >
              {submitting ? "Ajout..." : "Ajouter"}
            </button>
          </>
        }
      >
        {
          <>
            <div className="form-row">
              <div className="form-group">
                <div className="form-label">Nom de l'enseignant</div>
                <input type="text" className="form-control"
                  placeholder="Nom de l'enseignant"
                  value={form.name}
                  onChange={handleChange("name")}
                />
              </div>
              <div className="form-group">
                <div className="form-label">Numero de Telephone</div>
                <input type="text" className="form-control"
                  placeholder="Numero de telephone de l'enseignant"
                  value={form.contact}
                  onChange={handleChange("contact")}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <div className="form-label">Selectionner la matiere</div>
                <select type="text" className="form-control"
                  value={form.subjectId}
                  onChange={handleChange("subjectId")}
                >
                  <option value="">Matiere</option>
                  {
                    subjects.map(subject => <option value={subject.id} key={subject.id}>{subject.name}</option>)
                  }
                </select>
              </div>

              <div className="form-group">
                <div className="form-label">Selectionner la classe</div>
                <select type="text" className="form-control"
                  value={form.classroomId}
                  onChange={handleChange("classroomId")}
                >
                  <option value="">Classe</option>
                  {
                    classrooms.map(classroom => <option value={classroom.id} key={classroom.id}>{classroom.name.toUpperCase()}</option>)
                  }
                </select>
              </div>
            </div>
          </>
        }
      </Modal>


    </div>
  );
}