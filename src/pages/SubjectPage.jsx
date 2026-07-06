import { use, useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import { Book, BookPlus, FileText, IndentDecrease, Nut, Text, TextIcon } from "lucide-react";
import "./StudentPage.css"
import Modal from "../components/Modal";
import { classroomApi } from "../api/client";
import { subjectApi } from "../api/client";


export default function SubjectPage() {

  const [errors, setErrors] = useState([])
  const [modal, setModal] = useState(false)
  const [subjectModal, setSubjectModal] = useState(true)
  const [subjects, setSubjects] = useState([])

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

  const [subjectsCoef, setSubjectsCoef] = useState([])

  const getSubjectsWithCoef = async () => {
    try {
      const response = await subjectApi.getCoefficients();
      const data = response.data

      if (data.success) {
        setSubjectsCoef(data.data)
      } else {
        setErrors(err => [...err, data])
      }
    } catch (error) {
      console.log(error.message);

    }
  }

  //etat du formulaire pour filtrer les sujets par niveau et/ou specialite
  const [subjectFilterForm, setSubjectFilterForm] = useState({
    "levelId": 0,
    "specialityId": 0
  })

  const [levels, setLevels] = useState([
    {
      "id": "",
      "name": ""
    }
  ])

  const fetchLevels = async () => {
    try {
      const response = await classroomApi.getLevels();
      setLevels(response.data.data);
    } catch (error) {
      setErrors((e) => [...e, error.message]);
    }
  };

  const [specialities, setSpecialities] = useState([])

  const fetchSpecialities = async () => {
    try {
      const response = await classroomApi.getSpecialities();
      setSpecialities(response.data.data);
    } catch (error) {
      setErrors((e) => [...e, error.message]);
    }
  };

  // pour ajouter une nouvelle matiere
  const [subjectName, setSubjectName] = useState("")

  const addSubject = async () => {
    try {
      const response = await subjectApi.postSubject({ "name": subjectName })
      const data = response.data

      if (data.success) {
        console.log(data.message);
        getSubjects()
        // message de confirmation
      }
      else {
        console.log(data);

        setErrors((e) => [...e, data]);
      }

    } catch (error) {
      console.log(error);

    }
    setModal(false)
  }

  //etat du formulaire pour definir le coefficient d'une matiere en fonction du niveau et de la specialite
  const [coefficientForm, setCoefficientForm] = useState({
    "value": "",
    "subjectId": "",
    "levelId": "",
    "specialityId": ""
  })

  const addCoefficient = async () => {
    try {
      const response = await subjectApi.addCoefficient(coefficientForm)
      const data = response.data

      console.log(coefficientForm);

      if (data.success) {
        console.log(data.message);
        getSubjectsWithCoef()
        // message de confirmation
      }
      else {
        setErrors((e) => [...e, data]);
      }

    } catch (error) {
      console.log(error);

    }
    setModal(false)
  }

  const onClose = () => {
    setModal(false)
  }

  const [sections, setSections] = useState([]);

  const [section_, setSection] = useState("francophone")

  const fetchSections = async () => {
    try {
      const response = await classroomApi.getSections();
      setSections(response.data.data);
    } catch (error) {
      setErrors((e) => [...e, error.message]);
    }
  };


  useEffect(() => {
    getSubjectsWithCoef()
    fetchLevels()
    fetchSpecialities()
    fetchSections()
    getSubjects()
  }, [])

  return (
    <div className="subject-page">
      <header>
        <div>
          <h1 className="page-title">
            Gestion des matieres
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
            onClick={() => {
              setSubjectModal(true)
              setModal(true)
            }}
          >
            <BookPlus size={15} />
            <span>Ajouter une matiere</span>
          </button>

          <button
            className="btn primary"
            onClick={() => {
              setSubjectModal(false)
              setModal(true)
            }}
          >

            <span>Definir le coefficient d'une matiere</span>
          </button>
        </div>
      </header>

      <main style={{
        display: "flex",
        gap: "10px"
      }}>
        <div className="card">
          <div className="card-header">
            {/* <div className="section-tabs">
              {sections.map((section) => (
                <button
                  className={`btn small${section_.toLowerCase() == section.name.toLowerCase() ? " active" : ""} ${section.name.toLowerCase() === "anglophone" ? " anglophone" : " fracophone"}`}
                  key={section.id}
                  onClick={() => setSection(section.name.toLowerCase())}
                >
                  <span>{section.name.toLowerCase()}</span>
                </button>
              ))}
            </div> */}
          </div>
          {
            subjects.length == 0
              ?
              (<EmptyState
                icon={Text}
                title="Aucune matiere trouvee"

              />)
              :
              (<div className="table-wrap">

                <table className="table">
                  <thead>
                    <tr>
                      <th></th>
                      <th>Matieres</th>
                    </tr>
                  </thead>

                  <tbody>
                    {
                      subjects.map((subject, i) => (<tr key={subject.id}>
                        <td>
                          {i + 1}
                        </td>
                        <td>
                          {subject.name}
                        </td>

                      </tr>))
                    }
                  </tbody>
                </table>

              </div>)
          }

        </div>

        <div className="card"
          style={{
            flex: "1"
          }}
        >
          <div className="card-header">
            <p>Coefficients des matieres par classe</p>
          </div>

          <div className="card-body"
            style={{ paddingBottom: 0 }}
          >

            {/* <div className="toolbar">

              <select
                className="toolbar-select"
                value={subjectFilterForm.levelId}
                onChange={(e) => setSubjectFilterForm((form) => ({ ...form, levelId: e.target.value }))}
              >
                <option value="">Filtrer les matieres par niveau</option>
                {
                  levels.map(level => (
                    <option value={level.id} key={level.id}>
                      {level.name.toUpperCase()}
                    </option>
                  ))
                }
              </select>

              <select
                className="toolbar-select"
                value={subjectFilterForm.specialityId}
                onChange={(e) => setSubjectFilterForm((form) => ({ ...form, specialityId: e.target.value }))}
              >
                <option value="">Filtrer les matieres par serie</option>
                {
                  specialities.map(speciality => (
                    <option value={speciality.id} key={speciality.id}>
                      {speciality.name.toUpperCase()}
                    </option>
                  ))
                }
              </select>

              <button className="btn secondary">
                Filtrer
              </button>
            </div> */}
          </div>

          {
            subjectsCoef.length == 0
              ?
              (<EmptyState
                icon={Text}
                title="Aucune matiere trouvee"

              />)
              :
              (<div className="table-wrap">

                <table className="table">
                  <thead>
                    <tr>

                      <th>Matieres</th>
                      <th>Niveaux</th>
                      <th>Series</th>
                      <th>Coefficients</th>
                    </tr>
                  </thead>

                  <tbody>
                    {
                      subjectsCoef.map((subject) => (<tr key={subject.id}>

                        <td>
                          {subject.subject}
                        </td>
                        <td>
                          {subject.level.toUpperCase()}
                        </td>
                        <td>
                          {subject.speciality}
                        </td>
                        <td>
                          {subject.value}
                        </td>
                      </tr>))
                    }
                  </tbody>
                </table>

              </div>)
          }

        </div>
      </main>



      {/**Modal pour ajouter une matiere et definir le coefficient d'une matiere */}
      <Modal
        title={subjectModal ? "Ajout d'une nouvelle matiere" : "Definir le coefficient d'une matiere"}
        open={modal}
        onClose={onClose}
        footer={
          <>
            <button
              className="btn secondary"
              onClick={() => setModal(false)}
            >
              Annuler
            </button>
            <button className="btn primary"
              onClick={() => { subjectModal ? addSubject() : addCoefficient() }}
            >
              {subjectModal ? "Ajouter" : "Enregistrer"}
            </button>
          </>
        }
      >
        {
          subjectModal ?
            (<div className="form-group">
              <div className="form-label">Nom de la matiere</div>
              <input type="text" className="form-control"
                placeholder="Nom de la matiere"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
              />
            </div>)
            :
            (<>
              <div className="form-row">

                <div className="form-group">
                  <div className="form-label">Selectionner la matiere</div>
                  <select type="text" className="form-control"
                    value={coefficientForm.subjectId}
                    onChange={(e) => setCoefficientForm((prev) => ({ ...prev, subjectId: e.target.value }))}
                  >
                    <option value="">Matiere</option>
                    {
                      subjects.map(subject => <option value={subject.id} key={subject.id}>{subject.name}</option>)
                    }
                  </select>
                </div>

                <div className="form-group">
                  <div className="form-label">Selectionner le niveau</div>
                  <select type="text" className="form-control"
                    value={coefficientForm.levelId}
                    onChange={(e) => setCoefficientForm((prev) => ({ ...prev, levelId: e.target.value }))}
                  >
                    <option value="">Niveau</option>
                    {
                      levels.map(level => <option value={level.id} key={level.id}>{level.name.toUpperCase()}</option>)
                    }
                  </select>
                </div>

              </div>

              <div className="form-row">

                <div className="form-group">
                  <div className="form-label">Selectionner la serie ou non</div>
                  <select type="text" className="form-control"
                    value={coefficientForm.specialityId}
                    onChange={(e) => setCoefficientForm((prev) => ({ ...prev, specialityId: e.target.value }))}
                  >
                    <option value="">Serie</option>
                    {
                      specialities.map(speciality => <option value={speciality.id} key={speciality.id}>{speciality.name.toUpperCase()}</option>)
                    }
                  </select>
                </div>

                <div className="form-group">
                  <div className="form-label">Coefficient</div>
                  <input type="text" className="form-control"
                    value={coefficientForm.value}
                    placeholder="Entrer le coefficient"
                    onChange={(e) => setCoefficientForm((prev) => ({ ...prev, value: e.target.value }))}
                  />

                </div>

              </div>
            </>
            )
        }

      </Modal>


    </div>
  );
}