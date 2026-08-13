import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import { Layers, PlusCircle, Trash, UserPlus } from "lucide-react";
import "./SubjectPage.css";
import Modal from "../components/Modal";
import { classroomApi, teacherApi } from "../api/client";
import { subjectApi } from "../api/client";

export default function TeacherPage() {
  const [errors, setErrors] = useState([]);
  const [modal, setModal] = useState(false);
  const [affectModal, setAffectModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // États principaux
  const [subjects, setSubjects] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [classTeachers, setClassTeachers] = useState([]);

  // Formulaire d'ajout
  const [form, setForm] = useState({
    name: "",
    phone: "",
    sex: "M",
    classroomId: null,
    subjectId: null
  });

  // Formulaire d'affectation
  const [affectForm, setAffectForm] = useState({
    teacherId: "",
    classroomId: "",
    subjectId: ""
  });

  // Récupérer les matières
  const getSubjects = async () => {
    try {
      const response = await subjectApi.getSubjects();
      const data = response.data;
      if (response.status >= 200 && response.status <= 201) {
        setSubjects(data);
      } else {
        setErrors(err => [...err, data]);
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  // Récupérer les classes
  const getClassrooms = async () => {
    try {
      const response = await classroomApi.getClassrooms();
      const data = response.data;
      if (response.status >= 200 && response.status <= 201) {
        setClassrooms(data);
      } else {
        setErrors(err => [...err, data]);
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  // Récupérer les professeurs d'une classe
  const getClassTeachers = async (classroomId) => {
    if (!classroomId) {
      setClassTeachers([]);
      return;
    }
    try {
      const response = await teacherApi.getClassTeachers(classroomId);
      const data = response.data;
      if (response.status >= 200 && response.status <= 201) {
        setClassTeachers(data);
      } else {
        setErrors(err => [...err, data]);
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  // Ajouter un professeur
  const addTeacher = async () => {
    if (!form.name.trim() || !form.phone.trim() || !form.sex) {
      setErrors(["Veuillez remplir tous les champs obligatoires"]);
      return;
    }

    setSubmitting(true);
    try {
      const response = await teacherApi.addTeacher(form);
      const data = response.data;
      if (response.status >= 200 && response.status <= 201) {
        // Rafraîchir la liste des professeurs de la classe sélectionnée
        if (selectedClassId) {
          await getClassTeachers(selectedClassId);
        }
        setModal(false);
        setForm({ name: "", phone: "", sex: "M" });
        setErrors([]);
      } else {
        setErrors([data.message || "Erreur lors de la création"]);
      }
    } catch (error) {
      console.log(error.message);
      setErrors([error]);
    } finally {
      setSubmitting(false);
    }
  };

  // Affecter un professeur à une classe
  const addAffectation = async () => {
    if (!affectForm.teacherId || !affectForm.classroomId || !affectForm.subjectId) {
      setErrors(["Veuillez remplir tous les champs"]);
      return;
    }

    setSubmitting(true);
    try {
      const response = await teacherApi.addAffectation(affectForm);
      const data = response.data;
      if (response.status >= 200 && response.status <= 201) {
        // Rafraîchir la liste des professeurs de la classe sélectionnée
        if (selectedClassId) {
          await getClassTeachers(selectedClassId);
        }
        setAffectModal(false);
        setAffectForm({ teacherId: "", classroomId: "", subjectId: "" });
        setErrors([]);
      } else {
        setErrors([data.message || "Erreur lors de l'affectation"]);
      }
    } catch (error) {
      console.log(error.message);
      setErrors([error.message]);
    } finally {
      setSubmitting(false);
    }
  };

  // Supprimer une affectation
  const deleteAffectation = async (affectationId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir retirer ce professeur de cette classe ?")) {
      return;
    }

    try {
      await teacherApi.deleteAffectation(affectationId);
      if (selectedClassId) {
        await getClassTeachers(selectedClassId);
      }
    } catch (error) {
      console.log(error.message);
      setErrors([error.message]);
    }
  };

  const onClose = () => {
    setModal(false);
    setForm({ name: "", phone: "", sex: "M" });
    setErrors([]);
  };

  const onCloseAffect = () => {
    setAffectModal(false);
    setAffectForm({ teacherId: "", classroomId: "", subjectId: "" });
    setErrors([]);
  };

  const handleChange = (field) => (e) => {
    setForm(f => ({ ...f, [field]: e.target.value }));
  };

  const handleAffectChange = (field) => (e) => {
    setAffectForm(f => ({ ...f, [field]: e.target.value }));
  };

  useEffect(() => {
    getSubjects();
    getClassrooms();
  }, []);

  return (
    <div className="subject-page">
      <header>
        <div>
          <h1 className="page-title">Gestion des enseignants</h1>
          <div className="page-sub">
            {selectedClassId
              ? `${classTeachers.length} enseignant(s) dans cette classe`
              : "Sélectionnez une classe"}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <button className="btn primary" onClick={() => setModal(true)}>
            <UserPlus size={15} />
            <span>Ajouter un enseignant</span>
          </button>

          <button className="btn primary" onClick={() => setAffectModal(true)}>
            <PlusCircle size={15} />
            <span>Affecter à une classe</span>
          </button>
        </div>
      </header>

      <main>
        <div className="card">
          <div className="card-header">
            <p><strong>Enseignants par classe</strong></p>
          </div>

          <div className="card-body" style={{ paddingBottom: 0 }}>
            <div className="toolbar" style={{ marginBottom: "15px" }}>
              <div className="form-group">
                <label className="form-label">Sélectionner une classe</label>
                <select
                  className="form-control"
                  value={selectedClassId}
                  onChange={(e) => {
                    setSelectedClassId(e.target.value);
                    getClassTeachers(e.target.value);
                  }}
                >
                  <option value="">Choisir une classe</option>
                  {classrooms.map((classroom) => (
                    <option key={classroom.id} value={classroom.id}>
                      {classroom.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="table-wrap">
            {!selectedClassId ? (
              <EmptyState
                icon={Layers}
                title="Aucune classe sélectionnée"
                sub="Veuillez choisir une classe dans la liste déroulante"
              />
            ) : classTeachers.length === 0 ? (
              <EmptyState
                icon={Layers}
                title="Aucun enseignant"
                sub="Aucun enseignant n'est affecté à cette classe"
              />
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Enseignant</th>
                    <th>Téléphone</th>
                    <th>Matière</th>
                    <th style={{ textAlign: "center" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {classTeachers.map((teacher, index) => (
                    <tr key={teacher.id}>
                      <td>{index + 1}</td>
                      <td>
                        <span style={{ fontWeight: 600 }}>{teacher.name}</span>
                      </td>
                      <td>{teacher.phone || teacher.contact || "-"}</td>
                      <td>
                        {teacher.affectations?.map((aff, idx) => (
                          <span key={aff.id}>
                            {aff.subject}
                            {idx < teacher.affectations.length - 1 ? ", " : ""}
                          </span>
                        ))}
                      </td>
                      <td>
                        <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
                          {teacher.affectations?.map((aff) => (
                            <button
                              key={aff.id}
                              className="btn small danger"
                              onClick={() => deleteAffectation(aff.id)}
                              title="Retirer de cette classe"
                              style={{ color: "red", border: "1px solid red" }}
                            >
                              <Trash size={15} />
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>

      {/* Modal Ajouter un enseignant */}
      <Modal
        title="Ajouter un enseignant"
        open={modal}
        onClose={onClose}
        footer={
          <>
            <button className="btn secondary" onClick={onClose}>
              Annuler
            </button>
            <button className="btn primary" onClick={addTeacher} disabled={submitting}>
              {submitting ? "Ajout..." : <><UserPlus size={15} /> Ajouter</>}
            </button>
          </>
        }
      >
        <div>
          {errors.length > 0 && (
            <div className="alert alert-danger" style={{ marginBottom: "15px", padding: "10px", background: "#f8d7da", color: "#721c24", borderRadius: "4px" }}>
              {errors.map((error, index) => (
                <div key={index}>{typeof error === 'string' ? error : error.message || JSON.stringify(error)}</div>
              ))}
            </div>
          )}
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Nom complet *</label>
            <input
              type="text"
              className="form-control"
              placeholder="Nom de l'enseignant"
              value={form.name}
              onChange={handleChange("name")}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Téléphone *</label>
            <input
              type="text"
              className="form-control"
              placeholder="Numéro de téléphone"
              value={form.phone}
              onChange={handleChange("phone")}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Sexe *</label>
            <select className="form-control" value={form.sex} onChange={handleChange("sex")}>
              <option value="M">Masculin (M)</option>
              <option value="F">Féminin (F)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Classe *</label>
            <select
              className="form-control"
              value={form.classroomId}
              onChange={handleChange("classroomId")}
            >
              <option value="">Sélectionner une classe</option>
              {classrooms.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>
                  {classroom.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Matière *</label>
          <select
            className="form-control"
            value={form.subjectId}
            onChange={handleChange("subjectId")}
          >
            <option value="">Sélectionner une matière</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>

          <div style={{ marginTop: "10px", fontSize: "12px", color: "#666" }}>
            * Champs obligatoires
          </div>
        </div>
      </Modal>

      {/* Modal Affecter à une classe */}
      <Modal
        title="Affecter un enseignant à une classe"
        open={affectModal}
        onClose={onCloseAffect}
        footer={
          <>
            <button className="btn secondary" onClick={onCloseAffect}>
              Annuler
            </button>
            <button className="btn primary" onClick={addAffectation} disabled={submitting}>
              {submitting ? "Affectation..." : <><PlusCircle size={15} /> Affecter</>}
            </button>
          </>
        }
      >
        <div>
          {errors.length > 0 && (
            <div className="alert alert-danger" style={{ marginBottom: "15px", padding: "10px", background: "#f8d7da", color: "#721c24", borderRadius: "4px" }}>
              {errors.map((error, index) => (
                <div key={index}>• {typeof error === 'string' ? error : error.message || JSON.stringify(error)}</div>
              ))}
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Enseignant *</label>
              <select
                className="form-control"
                value={affectForm.teacherId}
                onChange={handleAffectChange("teacherId")}
              >
                <option value="">Sélectionner un enseignant</option>
                {classTeachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Classe *</label>
              <select
                className="form-control"
                value={affectForm.classroomId}
                onChange={handleAffectChange("classroomId")}
              >
                <option value="">Sélectionner une classe</option>
                {classrooms.map((classroom) => (
                  <option key={classroom.id} value={classroom.id}>
                    {classroom.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Matière *</label>
            <select
              className="form-control"
              value={affectForm.subjectId}
              onChange={handleAffectChange("subjectId")}
            >
              <option value="">Sélectionner une matière</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginTop: "10px", fontSize: "12px", color: "#666" }}>
            * Champs obligatoires
          </div>
        </div>
      </Modal>
    </div>
  );
}