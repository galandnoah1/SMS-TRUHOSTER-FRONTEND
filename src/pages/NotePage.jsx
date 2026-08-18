import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import {
  Text,
  PlusCircleIcon,
  EyeIcon,
  Pencil,
  Trash,
  Save,
  Eye,
} from "lucide-react";
import "./StudentPage.css";
import { classroomApi, noteApi, studentApi } from "../api/client";
import { subjectApi } from "../api/client";
import Modal from "../components/Modal";

export default function NotePage() {
  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // États des modals
  const [modal, setModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [confirmModal, setConfirmModal] = useState(false);

  // États principaux
  const [classrooms, setClassrooms] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [notes, setNotes] = useState([]);
  const [editingNote, setEditingNote] = useState(null);
  const [noteToDelete, setNoteToDelete] = useState(null);

  // Saisie de note en masse
  const [bulkentry, setBulkentry] = useState(false);
  const [bulkNotes, setBulkNotes] = useState([]); // [{ studentId, note }]

  // Permet de distinguer "pas encore cherché" de "cherché, aucun résultat"
  const [notesSearched, setNotesSearched] = useState(false);
  const [studentsLoaded, setStudentsLoaded] = useState(false);

  // Énumérations
  const EVALUATIONS = ["CC1", "CC2", "CC3", "CC4", "CC5", "CC6"];

  // Filtres
  const [filters, setFilters] = useState({
    classroomId: "",
    subjectId: "",
    evaluation: "",
  });

  // Formulaire note individuelle
  const [noteForm, setNoteForm] = useState({
    note: "",
    studentId: "",
    subjectId: "",
    evaluation: "",
    classroomId: "",
  });

  // Formulaire de mise à jour d'une note
  const [updateNoteForm, setUpdateNoteForm] = useState({
    note: null,
    subjectId: null,
    evaluation: EVALUATIONS[0],
    classroomId: null,
  });

  // Récupérer les classes
  const getClassrooms = async () => {
    try {
      const response = await classroomApi.getClassrooms();
      if (response.status >= 200 && response.status <= 201) {
        setClassrooms(response.data);
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  // Récupérer les matières
  const getSubjects = async () => {
    try {
      const response = await subjectApi.getSubjects();
      if (response.status >= 200 && response.status <= 201) {
        setSubjects(response.data);
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  // Récupérer les étudiants d'une classe
  const getStudents = async (classroomId) => {
    if (!classroomId) {
      setStudents([]);
      setStudentsLoaded(false);
      return;
    }
    try {
      const response = await studentApi.getStudentsByClassroom(classroomId);
      setStudents(response.data);
    } catch (error) {
      setErrors((err) => [...err, error.message]);
      setStudents([]);
    } finally {
      setStudentsLoaded(true);
    }
  };

  // Récupérer les notes filtrées
  const getNotes = async () => {
    if (!filters.classroomId || !filters.subjectId || !filters.evaluation) {
      setErrors([
        "Veuillez sélectionner une classe, une matière et une évaluation",
      ]);
      return;
    }

    try {
      const response = await noteApi.searchNotes(
        filters.classroomId,
        filters.subjectId,
        filters.evaluation,
      );
      if (response.status >= 200) {
        setNotes(response.data);
        setErrors([]);
      }
    } catch (error) {
      console.log(error.message);
      setErrors([error.message]);
    } finally {
      setNotesSearched(true);
    }
  };

  // Ajouter une note individuelle
  const addNote = async () => {
    if (
      !noteForm.note ||
      !noteForm.studentId ||
      !noteForm.subjectId ||
      !noteForm.evaluation ||
      !noteForm.classroomId
    ) {
      setErrors(["Veuillez remplir tous les champs"]);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        note: parseFloat(noteForm.note),
        studentId: parseInt(noteForm.studentId),
        subjectId: parseInt(noteForm.subjectId),
        evaluation: noteForm.evaluation,
        classroomId: parseInt(noteForm.classroomId),
      };

      const response = await noteApi.addNote(payload);
      if (response.status == 201) {
        await getNotes();
        setModal(false);
        setNoteForm({
          note: "",
          studentId: "",
          subjectId: "",
          evaluation: "",
          classroomId: "",
        });
        setErrors([]);
        alert("Note enregistrée avec succès");
      }
    } catch (error) {
      console.log(error.message);
      setErrors([error.response?.data?.error || error.message]);
    } finally {
      setSubmitting(false);
    }
  };

  // Ajouter des notes en masse
  // Payload attendu côté backend (BulkNoteRequest) :
  // { classroomId, subjectId, evaluation, notes: [{ studentId, note }] }
  const addBulkNotes = async () => {
    if (!filters.classroomId || !filters.subjectId || !filters.evaluation) {
      setErrors([
        "Veuillez sélectionner une classe, une matière et une évaluation",
      ]);
      return;
    }

    // On ne garde que les notes réellement saisies (non vides)
    const notesToSend = bulkNotes
      .filter((n) => n.note !== "" && n.note !== null && n.note !== undefined)
      .map((n) => ({
        studentId: parseInt(n.studentId),
        note: parseFloat(n.note),
      }))
      .filter((n) => !Number.isNaN(n.note));

    if (notesToSend.length === 0) {
      setErrors(["Veuillez saisir au moins une note"]);
      return;
    }

    const payload = {
      classroomId: parseInt(filters.classroomId),
      subjectId: parseInt(filters.subjectId),
      evaluation: filters.evaluation, // doit correspondre à l'enum Evaluation côté back (ex: "CC1")
      notes: notesToSend, // List<StudentNoteEntry>
    };

    setSubmitting(true);
    try {
      const response = await noteApi.addBulkNotes(payload);
      if (response.status ==201) {
        setBulkNotes([]);
        setErrors([]);
        alert(`${notesToSend.length} notes enregistrées avec succès`);
        // Si on est en train de consulter les mêmes notes, on rafraîchit
        if (notesSearched) {
          await getNotes();
        }
      }
    } catch (error) {
      console.log(error.message);
      setErrors([error.response?.data?.error || error.message]);
    } finally {
      setSubmitting(false);
    }
  };

  // Modifier une note
  const updateNote = async () => {
    if (!editingNote.note || editingNote.note.toString().trim() === "") {
      setErrors(["Veuillez saisir une note valide"]);
      return;
    }

    setSubmitting(true);
    try {
      const response = await noteApi.updateNote(editingNote.id, updateNoteForm);
      if (response.status >= 200 && response.status <= 201) {
        await getNotes();
        setEditModal(false);
        setEditingNote(null);
        setErrors([]);
      }
    } catch (error) {
      console.log(error.message);
      setErrors([error.message]);
    } finally {
      setSubmitting(false);
    }
  };

  // Supprimer une note
  const deleteNote = async () => {
    if (!noteToDelete) return;

    try {
      const response = await noteApi.deleteNote(noteToDelete);
      if (response.data.success) {
        await getNotes();
        setConfirmModal(false);
        setNoteToDelete(null);
      }
    } catch (error) {
      console.log(error.message);
      setErrors([error.message]);
    }
  };

  // Ouvrir le modal de modification
  const openEditModal = (note) => {
    setEditingNote({ ...note });
    setEditModal(true);
    setErrors([]);
  };

  // Ouvrir le modal de confirmation
  const openConfirmModal = (noteId) => {
    setNoteToDelete(noteId);
    setConfirmModal(true);
  };

  // Modifier un filtre
  const handleFilterChange = (field, value) => {
    setFilters({ ...filters, [field]: value });
  };

  // Changement de classe : réinitialise ce qui dépend de l'ancienne classe
  const handleClassroomChange = (classroomId) => {
    handleFilterChange("classroomId", classroomId);
    getStudents(classroomId);
    setNotesSearched(false);
    setNotes([]);
    setBulkNotes([]);
  };

  useEffect(() => {
    getClassrooms();
    getSubjects();
  }, []);

  const filtersEmpty =
    filters.classroomId === "" &&
    filters.subjectId === "" &&
    filters.evaluation === "";

  return (
    <div className="subject-page">
      <header>
        <div>
          <h1 className="page-title">Gestion des notes</h1>
          <div className="page-sub">
            {notes.length > 0
              ? `${notes.length} note(s)`
              : "Sélectionnez des filtres"}
          </div>
        </div>

        <div className="btn-bloc" style={{ display: "flex", gap: "10px" }}>
          <button className="btn primary" onClick={() => setBulkentry(false)}>
            <Eye size={18} />
            <span>Affichage de notes</span>
          </button>

          <button className="btn primary" onClick={() => setModal(true)}>
            <PlusCircleIcon size={18} />
            <span>Saisie de note</span>
          </button>

          <button
            className="btn primary"
            onClick={() => {
              setBulkentry(true);
            }}
          >
            <PlusCircleIcon size={18} />
            <span> Saisie en masse</span>
          </button>
        </div>
      </header>

      <main>
        <div className="card">
          <div className="card-header">
            <p>
              <strong>Filtres de recherche</strong>
            </p>
          </div>

          <div className="card-body" style={{ paddingBottom: 0 }}>
            <div className="toolbar">
              <select
                className="toolbar-select"
                value={filters.classroomId}
                onChange={(e) => handleClassroomChange(e.target.value)}
              >
                <option value="">Choisir une classe</option>
                {classrooms.map((classroom) => (
                  <option value={classroom.id} key={classroom.id}>
                    {classroom.name}
                  </option>
                ))}
              </select>

              <select
                className="toolbar-select"
                value={filters.subjectId}
                onChange={(e) =>
                  handleFilterChange("subjectId", e.target.value)
                }
              >
                <option value="">Choisir une matière</option>
                {subjects.map((subject) => (
                  <option value={subject.id} key={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>

              <select
                className="toolbar-select"
                value={filters.evaluation}
                onChange={(e) =>
                  handleFilterChange("evaluation", e.target.value)
                }
              >
                <option value="">Choisir une évaluation</option>
                {EVALUATIONS.map((evalName) => (
                  <option value={evalName} key={evalName}>
                    {evalName}
                  </option>
                ))}
              </select>

              {!bulkentry ? (
                <button className="btn primary" onClick={getNotes}>
                  <EyeIcon size={15} />
                  Afficher
                </button>
              ) : (
                <button
                  className="btn primary"
                  onClick={addBulkNotes}
                  disabled={submitting}
                >
                  {submitting ? "Enregistrement..." : "Enregistrer"}
                </button>
              )}
            </div>

            {errors.length > 0 && (
              <div
                className="alert alert-danger"
                style={{
                  marginTop: "15px",
                  padding: "10px",
                  background: "#f8d7da",
                  color: "#721c24",
                  borderRadius: "4px",
                }}
              >
                {errors.map((error, index) => (
                  <div key={index}>
                    {typeof error === "string"
                      ? error
                      : error.message || JSON.stringify(error)}
                  </div>
                ))}
              </div>
            )}
          </div>

          {!bulkentry ? (
            <div className="table-wrap">
              {filtersEmpty ? (
                <EmptyState
                  icon={Text}
                  title="Veuillez sélectionner une classe, une matière et une évaluation, puis cliquez sur afficher"
                />
              ) : notesSearched && notes.length === 0 ? (
                <EmptyState
                  icon={Text}
                  title="Aucune note trouvée pour cette classe, cette matière et cette évaluation"
                />
              ) : notes.length === 0 ? (
                <EmptyState
                  icon={Text}
                  title="Cliquez sur Afficher pour charger les notes"
                />
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Élève</th>
                      <th>Matière</th>
                      <th>Évaluation</th>
                      <th>Note</th>
                      <th style={{ textAlign: "center" }}>Modifier</th>
                    </tr>
                  </thead>

                  <tbody>
                    {notes.map((note, index) => (
                      <tr key={note.id}>
                        <td>{index + 1}</td>
                        <td>
                          <span style={{ fontWeight: 600 }}>
                            {note.studentName || note.student}
                          </span>
                        </td>
                        <td>{note.subject}</td>
                        <td>{note.evaluation}</td>
                        <td>
                          <span
                            className="badge badge-primary"
                            style={{ fontWeight: 700, fontSize: "14px" }}
                          >
                            {note.note || note.value_}
                          </span>
                        </td>
                        <td>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "center",
                              gap: "10px",
                            }}
                          >
                            <button
                              className="btn small secondary"
                              onClick={() => {
                                openEditModal(note);
                                setUpdateNoteForm({
                                  ...updateNoteForm,
                                  evaluation: filters.evaluation,
                                  subjectId: filters.subjectId,
                                  classroomId: filters.classroomId,
                                });
                              }}
                              title="Modifier"
                            >
                              <Pencil size={15} />
                            </button>
                          
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ) : (
            <div className="table-wrap">
              {filtersEmpty ? (
                <EmptyState
                  icon={Text}
                  title="Veuillez choisir une classe, une matière et une évaluation"
                />
              ) : studentsLoaded && students.length === 0 ? (
                <EmptyState
                  icon={Text}
                  title="Aucun élève trouvé dans cette classe"
                />
              ) : students.length === 0 ? (
                <EmptyState
                  icon={Text}
                  title="Sélectionnez une classe pour charger la liste des élèves"
                />
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Élève</th>
                      <th>Note</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((student) => {
                      const current = bulkNotes.find(
                        (n) => n.studentId === student.id,
                      );
                      return (
                        <tr key={student.id}>
                          <td>
                            <span style={{ fontWeight: 600 }}>
                              {student.lastname} {student.firstname}
                            </span>
                          </td>
                          <td>
                            <input
                              type="number"
                              className="form-control"
                              style={{ width: "70px" }}
                              min={0}
                              max={20}
                              step="0.5"
                              value={current?.note ?? ""}
                              onChange={(e) => {
                                const value = e.target.value;
                                setBulkNotes((prev) => {
                                  const existe = prev.some(
                                    (n) => n.studentId === student.id,
                                  );
                                  if (existe) {
                                    return prev.map((n) =>
                                      n.studentId === student.id
                                        ? { ...n, note: value }
                                        : n,
                                    );
                                  }
                                  return [
                                    ...prev,
                                    { studentId: student.id, note: value },
                                  ];
                                });
                              }}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Modal Saisie individuelle */}
      <Modal
        title="Saisie d'une note"
        open={modal}
        onClose={() => {
          setModal(false);
          setErrors([]);
          setNoteForm({
            note: "",
            studentId: "",
            subjectId: "",
            evaluation: "",
            classroomId: "",
          });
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
            <button
              className="btn primary"
              onClick={addNote}
              disabled={submitting}
            >
              {submitting ? (
                "Enregistrement..."
              ) : (
                <>
                  <Save size={15} /> Enregistrer
                </>
              )}
            </button>
          </>
        }
      >
        <div>
          {errors.length > 0 && (
            <div
              className="alert alert-danger"
              style={{
                marginBottom: "15px",
                padding: "10px",
                background: "#f8d7da",
                color: "#721c24",
                borderRadius: "4px",
              }}
            >
              {errors.map((error, index) => (
                <div key={index}>
                  {typeof error === "string"
                    ? error
                    : error.message || JSON.stringify(error)}
                </div>
              ))}
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Classe *</label>
              <select
                className="form-control"
                value={noteForm.classroomId}
                onChange={(e) => {
                  setNoteForm({ ...noteForm, classroomId: e.target.value });
                  if (e.target.value) getStudents(e.target.value);
                }}
              >
                <option value="">Sélectionner une classe</option>
                {classrooms.map((classroom) => (
                  <option key={classroom.id} value={classroom.id}>
                    {classroom.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Matière *</label>
              <select
                className="form-control"
                value={noteForm.subjectId}
                onChange={(e) =>
                  setNoteForm({ ...noteForm, subjectId: e.target.value })
                }
              >
                <option value="">Sélectionner une matière</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Évaluation *</label>
              <select
                className="form-control"
                value={noteForm.evaluation}
                onChange={(e) =>
                  setNoteForm({ ...noteForm, evaluation: e.target.value })
                }
              >
                <option value="">Sélectionner une évaluation</option>
                {EVALUATIONS.map((evalName) => (
                  <option key={evalName} value={evalName}>
                    {evalName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Élève *</label>
              <select
                className="form-control"
                value={noteForm.studentId}
                onChange={(e) =>
                  setNoteForm({ ...noteForm, studentId: e.target.value })
                }
              >
                <option value="">Sélectionner un élève</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.lastname} {student.firstname}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Note *</label>
            <input
              type="number"
              className="form-control"
              placeholder="Entrer la note (ex: 15.5)"
              value={noteForm.note}
              onChange={(e) =>
                setNoteForm({ ...noteForm, note: e.target.value })
              }
              min="0"
              max="20"
              step="0.5"
            />
          </div>
        </div>
      </Modal>

      {/* Modal Modifier une note */}
      <Modal
        title="Modifier une note"
        open={editModal}
        onClose={() => {
          setEditModal(false);
          setEditingNote(null);
          setErrors([]);
        }}
        footer={
          <>
            <button
              className="btn secondary"
              onClick={() => {
                setEditModal(false);
                setEditingNote(null);
                setErrors([]);
              }}
            >
              Annuler
            </button>
            <button
              className="btn primary"
              onClick={updateNote}
              disabled={submitting}
            >
              {submitting ? (
                "Modification..."
              ) : (
                <>
                  <Save size={15} /> Modifier
                </>
              )}
            </button>
          </>
        }
      >
        <div>
          {errors.length > 0 && (
            <div
              className="alert alert-danger"
              style={{
                marginBottom: "15px",
                padding: "10px",
                background: "#f8d7da",
                color: "#721c24",
                borderRadius: "4px",
              }}
            >
              {errors.map((error, index) => (
                <div key={index}>
                  {typeof error === "string"
                    ? error
                    : error.message || JSON.stringify(error)}
                </div>
              ))}
            </div>
          )}

          {editingNote && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Élève</label>
                  <input
                    className="form-control"
                    value={editingNote.studentName || editingNote.student || ""}
                    disabled
                    style={{ background: "#f5f5f5" }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Matière</label>
                  <input
                    className="form-control"
                    value={editingNote.subject || ""}
                    disabled
                    style={{ background: "#f5f5f5" }}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Évaluation</label>
                  <input
                    className="form-control"
                    value={editingNote.evaluation || ""}
                    disabled
                    style={{ background: "#f5f5f5" }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Nouvelle note *</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Entrer la nouvelle note"
                    value={editingNote.note || editingNote.value_ || ""}
                    onChange={(e) => {
                      setEditingNote({ ...editingNote, note: e.target.value });
                      setUpdateNoteForm({
                        ...updateNoteForm,
                        note: e.target.value,
                      });
                    }}
                    min="0"
                    max="20"
                    step="0.5"
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* Modal Confirmation de suppression */}
      <Modal
        title="Confirmer la suppression"
        open={confirmModal}
        onClose={() => {
          setConfirmModal(false);
          setNoteToDelete(null);
        }}
        footer={
          <>
            <button
              className="btn secondary"
              onClick={() => {
                setConfirmModal(false);
                setNoteToDelete(null);
              }}
            >
              Annuler
            </button>
            <button
              className="btn danger"
              onClick={deleteNote}
              style={{ background: "#dc3545", color: "white", border: "none" }}
            >
              <Trash size={15} />
              Supprimer
            </button>
          </>
        }
      >
        <p style={{ margin: "20px 0" }}>
          Êtes-vous sûr de vouloir supprimer cette note ? Cette action est
          irréversible.
        </p>
      </Modal>
    </div>
  );
}