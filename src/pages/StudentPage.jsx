import { useEffect, useState } from "react";
import { Users, Trash, Edit3, UserPlus2, Save } from "lucide-react";
import { classroomApi, studentApi } from "../api/client";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import "./StudentPage.css";

export default function StudentPage() {
  const [modal, setModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [confirmModal, setConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // États principaux
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [classStudents, setClassStudents] = useState([]);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);

  // Formulaire d'ajout
  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    isRepeating: false,
    classroomId: ""
  });

  // Formulaire de modification
  const [editForm, setEditForm] = useState({
    firstname: "",
    lastname: "",
    isRepeating: false,
    classroomId: ""
  });

  const [errors, setErrors] = useState([]);

  // Récupérer les classes
  const fetchClassrooms = async () => {
    try {
      const response = await classroomApi.getClassrooms();
      setClasses(response.data);
    } catch (error) {
      setErrors((e) => [...e, error.message]);
    }
  };

  // Récupérer les étudiants d'une classe
  const fetchClassStudents = async (classroomId) => {
    if (!classroomId) {
      setClassStudents([]);
      return;
    }
    try {
      const response = await studentApi.getStudentsByClassroom(classroomId);
      // GET /api/v1/students/classroom/{classroomId}
      const data = response.data;
      if (response.status >= 200 && response.status <= 201) {
        setClassStudents(data);
      } else {
        setErrors(err => [...err, data]);
      }
    } catch (error) {
      console.log(error.message);
      setErrors((e) => [...e, error.message]);
    }
  };

  // Ajouter un étudiant
  const addStudent = async () => {
    if (!form.firstname.trim() || !form.lastname.trim() || !form.classroomId) {
      setErrors(["Veuillez remplir tous les champs obligatoires"]);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        firstname: form.firstname,
        lastname: form.lastname,
        isRepeating: form.isRepeating === "true" || form.isRepeating === true,
        classroomId: parseInt(form.classroomId)
      };

      const response = await studentApi.postStudent(payload);
      const data = response.data;

      if (response.status >= 200) {
        await fetchClassStudents(selectedClassId);
        setModal(false);
        setForm({ firstname: "", lastname: "", isRepeating: false, classroomId: "" });
        setErrors([]);
      } else {
        setErrors([data.message || "Erreur lors de la création"]);
      }
    } catch (error) {
      console.log(error.message);
      setErrors([error.message]);
    } finally {
      setSubmitting(false);
    }
  };

  // Modifier un étudiant
  const updateStudent = async () => {
    if (!editForm.firstname.trim() || !editForm.lastname.trim() || !editForm.classroomId) {
      setErrors(["Veuillez remplir tous les champs obligatoires"]);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        firstname: editForm.firstname,
        lastname: editForm.lastname,
        isRepeating: editForm.isRepeating === "true" || editForm.isRepeating === true,
        classroomId: parseInt(editForm.classroomId)
      };

      const response = await studentApi.updateStudent(editingStudent.id, payload);
      const data = response.data;

      if (data.success) {
        await fetchClassStudents(selectedClassId);
        setEditModal(false);
        setEditingStudent(null);
        setErrors([]);
      } else {
        setErrors([data.message || "Erreur lors de la modification"]);
      }
    } catch (error) {
      console.log(error.message);
      setErrors([error.message]);
    } finally {
      setSubmitting(false);
    }
  };

  // Supprimer un étudiant
  const deleteStudent = async () => {
    if (!studentToDelete) return;

    try {
      const response = await studentApi.deleteStudent(studentToDelete);
      const data = response.data;

      if (data.success) {
        await fetchClassStudents(selectedClassId);
        setConfirmModal(false);
        setStudentToDelete(null);
      } else {
        setErrors([data.message || "Erreur lors de la suppression"]);
      }
    } catch (error) {
      console.log(error.message);
      setErrors([error.message]);
    }
  };

  // Ouvrir le modal de modification
  const openEditModal = (student) => {
    setEditingStudent(student);
    setEditForm({
      firstname: student.firstname || "",
      lastname: student.lastname || "",
      isRepeating: student.isRepeating || false,
      classroomId: student.classroomId || ""
    });
    setEditModal(true);
    setErrors([]);
  };

  // Ouvrir le modal de confirmation
  const openConfirmModal = (studentId) => {
    setStudentToDelete(studentId);
    setConfirmModal(true);
  };

  const onClose = () => {
    setModal(false);
    setForm({ firstname: "", lastname: "", isRepeating: false, classroomId: "" });
    setErrors([]);
  };

  const onCloseEdit = () => {
    setEditModal(false);
    setEditingStudent(null);
    setErrors([]);
  };

  const onCloseConfirm = () => {
    setConfirmModal(false);
    setStudentToDelete(null);
  };

  const handleChange = (field) => (e) => {
    setForm(f => ({ ...f, [field]: e.target.value }));
  };

  const handleEditChange = (field) => (e) => {
    setEditForm(f => ({ ...f, [field]: e.target.value }));
  };

  useEffect(() => {
    fetchClassrooms();
  }, []);

  return (
    <div className="student-page">
      <header>
        <div>
          <h1 className="page-title">Gestion des élèves</h1>
          <div className="page-sub">
            {selectedClassId
              ? `${classStudents.length} élève(s) dans cette classe`
              : "Sélectionnez une classe"}
          </div>
        </div>

        <button className="btn primary" onClick={() => setModal(true)}>
          <UserPlus2 size={15} />
          <span>Inscrire un élève</span>
        </button>
      </header>

      <main className="card">
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <div className="toolbar" style={{ marginBottom: "15px" }}>
            <div className="form-group">
              <label className="form-label">Sélectionner une classe</label>
              <select
                className="form-control"
                value={selectedClassId}
                onChange={(e) => {
                  setSelectedClassId(e.target.value);
                  fetchClassStudents(e.target.value);
                }}
              >
                <option value=""> Choisir une classe</option>
                {classes.map((classe) => (
                  <option key={classe.id} value={classe.id}>
                    {classe.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="table-wrap">
          {!selectedClassId ? (
            <EmptyState
              icon={Users}
              title="Aucune classe sélectionnée"
              sub="Veuillez choisir une classe dans la liste déroulante"
            />
          ) : classStudents.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Aucun élève"
              sub="Aucun élève n'est inscrit dans cette classe"
            />
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Matricule</th>
                  <th>Nom complet</th>
                  <th>Classe</th>
                  <th>Redoublant</th>
                  <th style={{ textAlign: "center" }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {classStudents.map((student, index) => (
                  <tr key={student.id}>
                    <td>{index + 1}</td>
                    <td>
                      <span style={{ fontWeight: 600 }}>{student.matricule || "-"}</span>
                    </td>
                    <td>
                      <span style={{ fontWeight: 600 }}>
                        {student.lastname?.toUpperCase() || ""} {student.firstname?.toUpperCase() || ""}
                      </span>
                    </td>
                    <td>{student.classroom || "-"}</td>
                    <td>
                      <span className={`badge ${student.isRepeating ? 'badge-danger' : 'badge-success'}`}>
                        {student.isRepeating ? "Oui" : "Non"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
                        <button
                          className="btn small secondary"
                          onClick={() => openEditModal(student)}
                          title="Modifier"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          className="btn small danger"
                          onClick={() => openConfirmModal(student.id)}
                          title="Supprimer"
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
      </main>

      {/* Modal Ajouter un élève */}
      <Modal
        title="Inscrire un élève"
        open={modal}
        onClose={onClose}
        footer={
          <>
            <button className="btn secondary" onClick={onClose}>
              Annuler
            </button>
            <button className="btn primary" onClick={addStudent} disabled={submitting}>
              {submitting ? "Inscription..." : <><Save size={15} /> Inscrire</>}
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
              <label className="form-label">Prénom *</label>
              <input
                className="form-control"
                placeholder="Prénom de l'élève"
                value={form.firstname}
                onChange={handleChange("firstname")}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Nom *</label>
              <input
                className="form-control"
                placeholder="Nom de l'élève"
                value={form.lastname}
                onChange={handleChange("lastname")}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Classe *</label>
              <select
                className="form-control"
                value={form.classroomId}
                onChange={handleChange("classroomId")}
              >
                <option value="">Sélectionner une classe</option>
                {classes.map((classe) => (
                  <option key={classe.id} value={classe.id}>
                    {classe.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Redoublant</label>
              <select
                className="form-control"
                value={form.isRepeating}
                onChange={handleChange("isRepeating")}
              >
                <option value={false}>Non</option>
                <option value={true}>Oui</option>
              </select>
            </div>
          </div>

          <div style={{ marginTop: "10px", fontSize: "12px", color: "#666" }}>
            * Champs obligatoires
          </div>
        </div>
      </Modal>

      {/* Modal Modifier un élève */}
      <Modal
        title="Modifier un élève"
        open={editModal}
        onClose={onCloseEdit}
        footer={
          <>
            <button className="btn secondary" onClick={onCloseEdit}>
              Annuler
            </button>
            <button className="btn primary" onClick={updateStudent} disabled={submitting}>
              {submitting ? "Modification..." : <><Save size={15} /> Modifier</>}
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

          {editingStudent && (
            <div className="form-group" style={{ marginBottom: "15px" }}>
              <label className="form-label">Matricule</label>
              <input
                className="form-control"
                value={editingStudent.matricule || "-"}
                disabled
                style={{ background: "#f5f5f5" }}
              />
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Prénom *</label>
              <input
                className="form-control"
                placeholder="Prénom de l'élève"
                value={editForm.firstname}
                onChange={handleEditChange("firstname")}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Nom *</label>
              <input
                className="form-control"
                placeholder="Nom de l'élève"
                value={editForm.lastname}
                onChange={handleEditChange("lastname")}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Classe *</label>
              <select
                className="form-control"
                value={editForm.classroomId}
                onChange={handleEditChange("classroomId")}
              >
                <option value="">Sélectionner une classe</option>
                {classes.map((classe) => (
                  <option key={classe.id} value={classe.id}>
                    {classe.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Redoublant</label>
              <select
                className="form-control"
                value={editForm.isRepeating}
                onChange={handleEditChange("isRepeating")}
              >
                <option value={false}>Non</option>
                <option value={true}>Oui</option>
              </select>
            </div>
          </div>

          <div style={{ marginTop: "10px", fontSize: "12px", color: "#666" }}>
            * Champs obligatoires
          </div>
        </div>
      </Modal>

      {/* Modal Confirmation de suppression */}
      <Modal
        title="Confirmer la suppression"
        open={confirmModal}
        onClose={onCloseConfirm}
        footer={
          <>
            <button className="btn secondary" onClick={onCloseConfirm}>
              Annuler
            </button>
            <button className="btn danger" onClick={deleteStudent} style={{ background: "#dc3545", color: "white", border: "none" }}>
              <Trash size={15} />
              Supprimer
            </button>
          </>
        }
      >
        <p style={{ margin: "20px 0" }}>
          Êtes-vous sûr de vouloir supprimer cet élève ? Cette action est irréversible.
        </p>
      </Modal>
    </div>
  );
}