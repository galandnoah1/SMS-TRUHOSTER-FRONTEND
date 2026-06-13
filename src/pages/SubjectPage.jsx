import { useState } from "react";
import EmptyState from "../components/EmptyState";
import { Book, BookPlus, FileText, IndentDecrease, Nut, Text, TextIcon } from "lucide-react";
import "./StudentPage.css"
import Modal from "../components/Modal";


export default function SubjectPage() {

  const [modal, setModal] = useState(false)
  const [subjectModal, setSubjectModal] = useState(true)
  const [subjects, setSubjects] = useState([
    {
      "id": 1,
      "value": 7,
      "subject": "Mathematique",
      "level": "Tle",
      "speciality": "C"
    }
  ])

  //etat du formulaire pour filtrer les sujets par niveau et/ou specialite
  const [subjectFilterForm, setSubjectFilterForm] = useState({
    "levelId": 0,
    "specialityId": 0
  })

  const [levels, setLevels] = useState([
    {
      "id": 7,
      "name": "tle"
    }
  ])

  const [specialities, setSpecialities] = useState([
    {
      "id": 2,
      "name": "C"
    }
  ])

  // pour ajouter une nouvelle matiere
  const [subjectName, setSubjectName] = useState("")

  const addSubject = () => {
    try {
      console.log(subjectName);

    } catch (error) {
      console.log(error);

    }
    setModal(false)
  }

  //etat du formulaire pour definir le coefficient d'une matiere en fonction du niveau et de la specialite
  const [coefficientForm, setCoefficientForm] = useState({
    "value": 1,
    "subjectId": 1,
    "levelId": 1,
    "specialityId": ""
  })

  const addCoefficient = () => {
    try {
      console.log(coefficientForm);

    } catch (error) {
      console.log(error);
    }
    setModal(false)
  }

  const onClose = () => {
    setModal(false)
  }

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

      <main className="card">

        <div className="card-body"
          style={{ paddingBottom: 0 }}
        >
          <div className="toolbar">
            <select
              className="toolbar-select"
              value={subjectFilterForm.levelId}
              onChange={(e) => setSubjectFilterForm((form) => ({ ...form, levelId: e.target.value }))}
            >
              <option value="">Filtrer les matieres par niveau</option>
              {
                levels.map(level => (
                  <option value={level.id} key={level.id}>
                    {level.name}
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
                    {speciality.name}
                  </option>
                ))
              }
            </select>

            <button className="btn secondary">
              Filtrer
            </button>
          </div>
        </div>

        {
          subjects.length == 0
            ?
            (<EmptyState
              icon={Text}
              title="Aucune matiere trouvee pour cette classe"

            />)
            :
            (<div className="table-wrap">

              <table className="table">
                <thead>
                  <tr>
                    <th></th>
                    <th>Nom</th>
                    <th>Niveau</th>
                    <th>Serie</th>
                    <th>Coefficient</th>
                  </tr>
                </thead>

                <tbody>
                  {
                    subjects.map((subject, i) => (<tr key={subject.id}>
                      <td>
                        {i + 1}
                      </td>
                      <td>
                        {subject.subject}
                      </td>
                      <td>
                        {subject.level}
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
              onClick={subjectModal ? addSubject : addCoefficient}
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
                onChange={(e) => setSubjectName(e.target.value.toLowerCase())}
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
                      subjects.map(subject => <option value={subject.id} key={subject.id}>{subject.subject}</option>)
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
                      levels.map(level => <option value={level.id} key={level.id}>{level.name}</option>)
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
                      specialities.map(speciality => <option value={speciality.id} key={speciality.id}>{speciality.name}</option>)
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