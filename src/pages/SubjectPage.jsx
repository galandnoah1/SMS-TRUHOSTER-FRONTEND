import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import { BookPlus, Layers, Pencil, Trash } from "lucide-react";
import "./SubjectPage.css";
import Modal from "../components/Modal";
import { classroomApi, subjectApi } from "../api/client";

// Définition des énumérations
const ENUMS = {
  SECTIONS: ["ANGLOPHONE", "FRANCOPHONE"],
  GROUPS: [
    "MATIERES_LITTERAIRES",
    "MATIERES_SCIENTIFIQUES",
    "MATIERES_PRATIQUES",
    "COMPULSORY_SUBJECTS",
    "SCIENCES_SUBJECTS",
    "ARTS_SUBJECTS",
    "ADDITIONAL_SUBJECTS"
  ]
};

export default function SubjectPage() {
  // États principaux
  const [errors, setErrors] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [classSubjects, setClassSubjects] = useState([]);

  // États des modals
  const [modal, setModal] = useState(false);
  const [subjectModal, setSubjectModal] = useState(true);
  const [editModal, setEditModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);

  // État du formulaire d'ajout de matière
  const [subjectForm, setSubjectForm] = useState({
    name: "",
    section: "",
    subjectGroup: ""
  });

  // État du formulaire d'association
  const [coefficientForm, setCoefficientForm] = useState({
    value: "",
    subjectId: "",
    classroomId: ""
  });

  // Récupérer toutes les matières
  const fetchSubjects = async () => {
    try {
      const response = await subjectApi.getSubjects();
      const data = response.data;
      if (data.success) {
        setSubjects(data.data);
      } else {
        setErrors(err => [...err, data]);
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  // Récupérer toutes les classes
  const fetchClasses = async () => {
    try {
      const response = await classroomApi.getClassrooms();
      setClasses(response.data.data);
    } catch (error) {
      setErrors((e) => [...e, error.message]);
    }
  };

  // Récupérer les matières d'une classe
  const fetchClassSubjects = async (classroomId) => {
    if (!classroomId) {
      setClassSubjects([]);
      return;
    }
    try {
      const response = await subjectApi.getClassroomSubjects(classroomId);
      // GET /api/v1/subjects/classroom/{classroomId}
      const data = response.data;
      if (data.success) {
        setClassSubjects(data.data);
      } else {
        setErrors(err => [...err, data]);
      }
    } catch (error) {
      console.log(error.message);
      setErrors((e) => [...e, error.message]);
    }
  };

  // Ajouter une matière
  const addSubject = async () => {
    // Validation
    if (!subjectForm.name || !subjectForm.section || !subjectForm.subjectGroup) {
      setErrors(["Veuillez remplir tous les champs obligatoires"]);
      return;
    }

    try {
      const response = await subjectApi.postSubject(subjectForm);
      const data = response.data;
      if (data.success) {
        await fetchSubjects();
        setModal(false);
        setSubjectForm({ name: "", section: "", subjectGroup: "" });
        setErrors([]);
      } else {
        setErrors([data.message || "Erreur lors de la création"]);
      }
    } catch (error) {
      console.log(error);
      setErrors([error.message]);
    }
  };

  // Associer une matière à une classe
  const addCoefficient = async () => {
    // Validation
    if (!coefficientForm.subjectId || !coefficientForm.classroomId || !coefficientForm.value) {
      setErrors(["Veuillez remplir tous les champs obligatoires"]);
      return;
    }

    try {
      const response = await subjectApi.addCoefficient(coefficientForm);
      const data = response.data;
      if (data.success) {
        await fetchClassSubjects(selectedClassId);
        setModal(false);
        setCoefficientForm({ value: "", subjectId: "", classroomId: "" });
        setErrors([]);
      } else {
        setErrors([data.message || "Erreur lors de l'association"]);
      }
    } catch (error) {
      console.log(error);
      setErrors([error.message]);
    }
  };

  // Modifier le coefficient
  const updateCoefficient = async () => {
    try {
      const response = await subjectApi.updateCoefficient(editingSubject.id, {
        coefficient: editingSubject.coefficient
      });
      // PATCH /api/v1/subjects/coefficients/{id}
      const data = response.data;
      if (data.success) {
        await fetchClassSubjects(selectedClassId);
        setEditModal(false);
        setEditingSubject(null);
        setErrors([]);
      } else {
        setErrors([data.message || "Erreur lors de la modification"]);
      }
    } catch (error) {
      console.log(error);
      setErrors([error.message]);
    }
  };

  // Supprimer l'association
  const deleteAssociation = async (subjectId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette matière de la classe ?")) {
      return;
    }

    try {
      await subjectApi.deleteCoefficient(subjectId);
      // DELETE /api/v1/subjects/coefficients/{id}
      await fetchClassSubjects(selectedClassId);
    } catch (error) {
      console.log(error);
      setErrors((e) => [...e, error.message]);
    }
  };

  // Ouvrir le modal de modification
  const openEditModal = (subject) => {
    setEditingSubject({
      id: subject.id,
      coefficient: subject.coefficient
    });
    setEditModal(true);
  };

  useEffect(() => {
    fetchSubjects();
    fetchClasses();
  }, []);

  return (
    <div className="subject-page">
      <header>
        <div>
          <h1 className="page-title">Gestion des matières</h1>
          <div className="page-sub">{subjects.length} matières au total</div>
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
              setSubjectModal(true);
              setModal(true);
              setErrors([]);
              setSubjectForm({ name: "", section: "", subjectGroup: "" });
            }}
          >
            <BookPlus size={15} />
            <span>Ajouter une matière</span>
          </button>

          <button
            className="btn primary"
            onClick={() => {
              setSubjectModal(false);
              setModal(true);
              setErrors([]);
              setCoefficientForm({ value: "", subjectId: "", classroomId: "" });
            }}
          >
            <span>🔗 Associer à une classe</span>
          </button>
        </div>
      </header>

      <main>
        <div className="card">
          <div className="card-header">
            <div className="card-title">Matières disponibles</div>
          </div>

          <div className="table-wrap">
            {subjects.length === 0 ? (
              <EmptyState
                icon={Layers}
                title="Aucune matière"
                sub="Aucune matière n'a été créée"
              />
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Nom</th>
                    <th>Section</th>
                    <th>Groupe</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((subject, index) => (
                    <tr key={subject.id}>
                      <td>{index + 1}</td>
                      <td>
                        <span style={{ fontWeight: 600 }}>{subject.name}</span>
                      </td>
                      <td>{subject.section}</td>
                      <td>{subject.subjectGroup}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="card" style={{ flex: 1 }}>
          <div className="card-header">
            <div className="card-title">Matières par classe</div>
          </div>

          <div className="card-body">
            <div className="toolbar" style={{ marginBottom: "15px" }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Sélectionner une classe</label>
                <select
                  className="form-control"
                  value={selectedClassId}
                  onChange={(e) => {
                    setSelectedClassId(e.target.value);
                    fetchClassSubjects(e.target.value);
                  }}
                >
                  <option value="">-- Choisir une classe --</option>
                  {classes.map((classe) => (
                    <option key={classe.id} value={classe.id}>
                      {classe.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="table-wrap">
              {!selectedClassId ? (
                <EmptyState
                  icon={Layers}
                  title="Aucune classe sélectionnée"
                  sub="Veuillez choisir une classe dans la liste déroulante"
                />
              ) : classSubjects.length === 0 ? (
                <EmptyState
                  icon={Layers}
                  title="Aucune matière"
                  sub="Aucune matière n'est associée à cette classe"
                />
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Matière</th>
                      <th>Coefficient</th>
                      <th style={{ textAlign: "center" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classSubjects.map((subject) => (
                      <tr key={subject.id}>
                        <td>
                          <span style={{ fontWeight: 600 }}>{subject.name}</span>
                        </td>
                        <td>
                          <span className="badge badge-primary">
                            Coef. {subject.coefficient}
                          </span>
                        </td>
                        <td>
                          <div style={{ 
                            display: "flex", 
                            justifyContent: "center", 
                            gap: "10px" 
                          }}>
                            <button
                              className="btn small secondary"
                              onClick={() => openEditModal(subject)}
                              title="Modifier le coefficient"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              className="btn small danger"
                              onClick={() => deleteAssociation(subject.id)}
                              title="Supprimer l'association"
                              style={{ color: "red", border: "1px solid red" }}
                            >
                              <Trash size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Modal Ajouter une matière */}
      <Modal
        title="Ajouter une nouvelle matière"
        open={modal && subjectModal}
        onClose={() => {
          setModal(false);
          setErrors([]);
        }}
        footer={
          <>
            <button
              className="btn secondary"
              onClick={() => {
                setModal(false);
                setErrors([]);
              }}
            >
              Annuler
            </button>
            <button className="btn primary" onClick={addSubject}>
              <BookPlus size={15} />
              Ajouter
            </button>
          </>
        }
      >
        <div>
          {errors.length > 0 && (
            <div className="alert alert-danger" style={{ marginBottom: "15px", padding: "10px", background: "#f8d7da", color: "#721c24", borderRadius: "4px" }}>
              {errors.map((error, index) => (
                <div key={index}>• {error}</div>
              ))}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Nom de la matière *</label>
            <input
              type="text"
              className="form-control"
              placeholder="Ex: Mathématiques, Physique, Anglais..."
              value={subjectForm.name}
              onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Section *</label>
              <select
                className="form-control"
                value={subjectForm.section}
                onChange={(e) => setSubjectForm({ ...subjectForm, section: e.target.value })}
              >
                <option value="">Sélectionner une section</option>
                {ENUMS.SECTIONS.map((section) => (
                  <option key={section} value={section}>
                    {section}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Groupe *</label>
              <select
                className="form-control"
                value={subjectForm.subjectGroup}
                onChange={(e) => setSubjectForm({ ...subjectForm, subjectGroup: e.target.value })}
              >
                <option value="">Sélectionner un groupe</option>
                {ENUMS.GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ marginTop: "10px", fontSize: "12px", color: "#666" }}>
            * Champs obligatoires
          </div>
        </div>
      </Modal>

      {/* Modal Associer à une classe */}
      <Modal
        title="Associer une matière à une classe"
        open={modal && !subjectModal}
        onClose={() => {
          setModal(false);
          setErrors([]);
        }}
        footer={
          <>
            <button
              className="btn secondary"
              onClick={() => {
                setModal(false);
                setErrors([]);
              }}
            >
              Annuler
            </button>
            <button className="btn primary" onClick={addCoefficient}>
              <span>🔗 Associer</span>
            </button>
          </>
        }
      >
        <div>
          {errors.length > 0 && (
            <div className="alert alert-danger" style={{ marginBottom: "15px", padding: "10px", background: "#f8d7da", color: "#721c24", borderRadius: "4px" }}>
              {errors.map((error, index) => (
                <div key={index}>• {error}</div>
              ))}
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Matière *</label>
              <select
                className="form-control"
                value={coefficientForm.subjectId}
                onChange={(e) => setCoefficientForm({ ...coefficientForm, subjectId: e.target.value })}
              >
                <option value="">Sélectionner une matière</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Classe *</label>
              <select
                className="form-control"
                value={coefficientForm.classroomId}
                onChange={(e) => setCoefficientForm({ ...coefficientForm, classroomId: e.target.value })}
              >
                <option value="">Sélectionner une classe</option>
                {classes.map((classe) => (
                  <option key={classe.id} value={classe.id}>
                    {classe.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Coefficient *</label>
            <input
              type="number"
              className="form-control"
              placeholder="Ex: 4, 3, 2..."
              value={coefficientForm.value}
              onChange={(e) => setCoefficientForm({ ...coefficientForm, value: e.target.value })}
              min="1"
              step="0.5"
            />
          </div>

          <div style={{ marginTop: "10px", fontSize: "12px", color: "#666" }}>
            * Champs obligatoires
          </div>
        </div>
      </Modal>

      {/* Modal Modifier le coefficient */}
      <Modal
        title="Modifier le coefficient"
        open={editModal}
        onClose={() => {
          setEditModal(false);
          setEditingSubject(null);
          setErrors([]);
        }}
        footer={
          <>
            <button
              className="btn secondary"
              onClick={() => {
                setEditModal(false);
                setEditingSubject(null);
                setErrors([]);
              }}
            >
              Annuler
            </button>
            <button className="btn primary" onClick={updateCoefficient}>
              <Pencil size={15} />
              Modifier
            </button>
          </>
        }
      >
        <div>
          {errors.length > 0 && (
            <div className="alert alert-danger" style={{ marginBottom: "15px", padding: "10px", background: "#f8d7da", color: "#721c24", borderRadius: "4px" }}>
              {errors.map((error, index) => (
                <div key={index}>• {error}</div>
              ))}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Nouveau coefficient</label>
            <input
              type="number"
              className="form-control"
              value={editingSubject?.coefficient || ""}
              onChange={(e) => setEditingSubject({ 
                ...editingSubject, 
                coefficient: e.target.value 
              })}
              min="1"
              step="0.5"
              placeholder="Entrer le nouveau coefficient"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}