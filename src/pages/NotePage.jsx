import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import { Text, PlusCircleIcon, EyeIcon, Pencil, Trash, Save, } from "lucide-react";
import "./StudentPage.css";
import { classroomApi, noteApi, studentApi } from "../api/client";
import { subjectApi } from "../api/client";
import Modal from "../components/Modal";

export default function NotePage() {
  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // États des modals
  const [modal, setModal] = useState(false);
  const [bulkModal, setBulkModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [confirmModal, setConfirmModal] = useState(false);

  // États principaux
  const [classrooms, setClassrooms] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [notes, setNotes] = useState([]);
  const [editingNote, setEditingNote] = useState(null);
  const [noteToDelete, setNoteToDelete] = useState(null);

  // Énumérations
  const EVALUATIONS = ["CC1", "CC2", "CC3", "CC4", "CC5", "CC6"];

  // Filtres
  const [filters, setFilters] = useState({
    classroomId: "",
    subjectId: "",
    evaluation: ""
  });

  // Formulaire note individuelle
  const [noteForm, setNoteForm] = useState({
    note: "",
    studentId: "",
    subjectId: "",
    evaluation: "",
    classroomId: ""
  });

  //Formulaire de mise à jour d'une note 
  const [updateNoteForm, setUpdateNoteForm] = useState({
    note: null,
    subjectId: null,
    evaluation: EVALUATIONS[0],
    classroomId: null
  })

  // Formulaire notes en masse
  const [bulkForm, setBulkForm] = useState({
    classroomId: "",
    subjectId: "",
    evaluation: ""
  });
  const [bulkNotes, setBulkNotes] = useState([]);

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
      return;
    }
    try {
      const response = await studentApi.getStudentsByClassroom(classroomId);
      setStudents(response.data);
    } catch (error) {
      setErrors((err) => [...err, error.message]);
    }
  };

  // Récupérer les notes filtrées
  const getNotes = async () => {
    if (!filters.classroomId || !filters.subjectId || !filters.evaluation) {
      setErrors(["Veuillez sélectionner une classe, une matière et une évaluation"]);
      return;
    }

    try {
      const response = await noteApi.searchNotes(
        filters.classroomId,
        filters.subjectId,
        filters.evaluation
      );
      // GET /api/v1/notes/search?classroomId=X&subjectId=Y&evaluation=Z
      if (response.status >= 200) {
        setNotes(response.data);
        setErrors([]);
      }
    } catch (error) {
      console.log(error.message);
      setErrors([error.message]);
    }
  };

  // Ajouter une note individuelle
  const addNote = async () => {
    if (!noteForm.note || !noteForm.studentId || !noteForm.subjectId || !noteForm.evaluation || !noteForm.classroomId) {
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
        classroomId: parseInt(noteForm.classroomId)
      };

      const response = await noteApi.addNote(payload);
      if (response.data.success) {
        await getNotes();
        setModal(false);
        setNoteForm({ note: "", studentId: "", subjectId: "", evaluation: "", classroomId: "" });
        setErrors([]);
      }
    } catch (error) {
      console.log(error.message);
      setErrors([error.response.data.error]);
    } finally {
      setSubmitting(false);
    }
  };

  // Ajouter des notes en masse
  const addBulkNotes = async () => {
    if (!bulkForm.classroomId || !bulkForm.subjectId || !bulkForm.evaluation) {
      setErrors(["Veuillez sélectionner une classe, une matière et une évaluation"]);
      return;
    }

    const notesToSave = bulkNotes
      .filter(n => n.note && n.note.trim() !== "")
      .map(n => ({
        note: parseFloat(n.note),
        studentId: parseInt(n.studentId),
        subjectId: parseInt(bulkForm.subjectId),
        evaluation: bulkForm.evaluation,
        classroomId: parseInt(bulkForm.classroomId)
      }));

    if (notesToSave.length === 0) {
      setErrors(["Veuillez saisir au moins une note"]);
      return;
    }

    setSubmitting(true);
    try {
      const response = await noteApi.addBulkNotes(notesToSave);
      if (response.data.success) {
        await getNotes();
        setBulkModal(false);
        setBulkNotes([]);
        setBulkForm({ classroomId: "", subjectId: "", evaluation: "" });
        setErrors([]);
      }
    } catch (error) {
      console.log(error.message);
      setErrors([error.message]);
    } finally {
      setSubmitting(false);
    }
  };

  // Modifier une note
  const updateNote = async () => {
    if (!editingNote.note || editingNote.note.trim() === "") {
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

  // Ouvrir le modal de saisie en masse
  const openBulkModal = (classroomId) => {
    setBulkForm({
      classroomId: classroomId,
      subjectId: "",
      evaluation: ""
    });
    setBulkNotes([]);
    setBulkModal(true);
    setErrors([]);
  };

  // Gérer le changement de classe dans le bulk
  const handleBulkClassChange = (classroomId) => {
    setBulkForm({ ...bulkForm, classroomId: classroomId });
    if (classroomId) {
      getStudents(classroomId);
      const studentList = students.map(s => ({
        studentId: s.id,
        studentName: s.lastname + " " + s.firstname,
        note: ""
      }));
      setBulkNotes(studentList);
    }
  };

  // Mettre à jour une note dans le bulk
  const updateBulkNote = (studentId, value) => {
    setBulkNotes(prev =>
      prev.map(n =>
        n.studentId === studentId ? { ...n, note: value } : n
      )
    );
  };

  // Modifier un filtre
  const handleFilterChange = (field, value) => {
    setFilters({ ...filters, [field]: value });
  };

  useEffect(() => {
    getClassrooms();
    getSubjects();
  }, []);

  return (
    <div className="subject-page">
      <header>
        <div>
          <h1 className="page-title">Gestion des notes</h1>
          <div className="page-sub">
            {notes.length > 0 ? `${notes.length} note(s)` : "Sélectionnez des filtres"}
          </div>
        </div>

        <div className="btn-bloc" style={{ display: "flex", gap: "10px" }}>
          <button
            className="btn primary"
            onClick={() => setModal(true)}
          >
            <PlusCircleIcon size={18} />
            <span>Saisie de note</span>
          </button>

          <button
            className="btn primary"
            onClick={() => {
              if (!filters.classroomId) {
                setErrors(["Veuillez d'abord sélectionner une classe dans les filtres"]);
                return;
              }
              openBulkModal(filters.classroomId);
            }}
            disabled={true}
          >
            <PlusCircleIcon size={18} />
            <span> Saisie en masse</span>
          </button>
        </div>
      </header>

      <main>
        <div className="card">
          <div className="card-header">
            <p><strong>Filtres de recherche</strong></p>
          </div>

          <div className="card-body" style={{ paddingBottom: 0 }}>
            <div className="toolbar">
              <select
                className="toolbar-select"
                value={filters.classroomId}
                onChange={(e) => handleFilterChange("classroomId", e.target.value)}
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
                onChange={(e) => handleFilterChange("subjectId", e.target.value)}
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
                onChange={(e) => handleFilterChange("evaluation", e.target.value)}
              >
                <option value="">Choisir une évaluation</option>
                {EVALUATIONS.map((evalName) => (
                  <option value={evalName} key={evalName}>
                    {evalName}
                  </option>
                ))}
              </select>

              <button className="btn primary" onClick={getNotes}>
                <EyeIcon size={15} />
                Afficher
              </button>
            </div>

            {errors.length > 0 && (
              <div className="alert alert-danger" style={{ marginTop: "15px", padding: "10px", background: "#f8d7da", color: "#721c24", borderRadius: "4px" }}>
                {errors.map((error, index) => (
                  <div key={index}>{typeof error === 'string' ? error : error.message || JSON.stringify(error)}</div>
                ))}
              </div>
            )}
          </div>

          <div className="table-wrap">
            {notes.length === 0 ? (
              <EmptyState
                icon={Text}
                title="Aucune note"
                sub="Sélectionnez une classe, une matière et une évaluation, puis cliquez sur Afficher"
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
                    <th style={{ textAlign: "center" }}>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {notes.map((note, index) => (
                    <tr key={note.id}>
                      <td>{index + 1}</td>
                      <td>
                        <span style={{ fontWeight: 600 }}>{note.studentName || note.student}</span>
                      </td>
                      <td>{note.subject}</td>
                      <td>{note.evaluation}</td>
                      <td>
                        <span className="badge badge-primary" style={{ fontWeight: 700, fontSize: "14px" }}>
                          {note.note || note.value_}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
                          <button
                            className="btn small secondary"
                            onClick={() => {
                              openEditModal(note);
                              setUpdateNoteForm({
                                ...updateNoteForm,
                                evaluation: filters.evaluation,
                                subjectId: filters.subjectId,
                                classroomId: filters.classroomId
                              })
                            }}
                            title="Modifier"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            className="btn small danger"
                            onClick={() => openConfirmModal(note.id)}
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
        </div>
      </main>

      {/* Modal Saisie individuelle */}
      <Modal
        title="Saisie d'une note"
        open={modal}
        onClose={() => {
          setModal(false);
          setErrors([]);
          setNoteForm({ note: "", studentId: "", subjectId: "", evaluation: "", classroomId: "" });
        }}
        footer={
          <>
            <button className="btn secondary" onClick={() => {
              setModal(false);
              setErrors([]);
            }}>
              Annuler
            </button>
            <button className="btn primary" onClick={addNote} disabled={submitting}>
              {submitting ? "Enregistrement..." : <><Save size={15} /> Enregistrer</>}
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
                onChange={(e) => setNoteForm({ ...noteForm, subjectId: e.target.value })}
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
                onChange={(e) => setNoteForm({ ...noteForm, evaluation: e.target.value })}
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
                onChange={(e) => setNoteForm({ ...noteForm, studentId: e.target.value })}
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
              onChange={(e) => setNoteForm({ ...noteForm, note: e.target.value })}
              min="0"
              max="20"
              step="0.5"
            />
          </div>

          <div style={{ marginTop: "10px", fontSize: "12px", color: "#666" }}>
            * Champs obligatoires
          </div>
        </div>
      </Modal>

      {/* Modal Saisie en masse */}
      <Modal
        title="Saisie en masse des notes"
        open={bulkModal}
        onClose={() => {
          setBulkModal(false);
          setErrors([]);
          setBulkNotes([]);
        }}
        footer={
          <>
            <button className="btn secondary" onClick={() => {
              setBulkModal(false);
              setErrors([]);
            }}>
              Annuler
            </button>
            <button className="btn primary" onClick={addBulkNotes} disabled={submitting}>
              {submitting ? "Enregistrement..." : <><Save size={15} /> Enregistrer toutes</>}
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

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Classe *</label>
              <select
                className="form-control"
                value={bulkForm.classroomId}
                onChange={(e) => handleBulkClassChange(e.target.value)}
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
                value={bulkForm.subjectId}
                onChange={(e) => setBulkForm({ ...bulkForm, subjectId: e.target.value })}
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

          <div className="form-group">
            <label className="form-label">Évaluation *</label>
            <select
              className="form-control"
              value={bulkForm.evaluation}
              onChange={(e) => setBulkForm({ ...bulkForm, evaluation: e.target.value })}
            >
              <option value="">Sélectionner une évaluation</option>
              {EVALUATIONS.map((evalName) => (
                <option key={evalName} value={evalName}>
                  {evalName}
                </option>
              ))}
            </select>
          </div>

          {bulkNotes.length > 0 && (
            <div className="table-wrap" style={{ marginTop: "15px" }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Élève</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {bulkNotes.map((item) => (
                    <tr key={item.studentId}>
                      <td>
                        <span style={{ fontWeight: 600 }}>{item.studentName}</span>
                      </td>
                      <td>
                        <input
                          type="number"
                          className="form-control"
                          placeholder="Note"
                          value={item.note}
                          onChange={(e) => updateBulkNote(item.studentId, e.target.value)}
                          style={{ width: "100px" }}
                          min="0"
                          max="20"
                          step="0.5"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ marginTop: "10px", fontSize: "12px", color: "#666" }}>
            * Champs obligatoires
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
            <button className="btn secondary" onClick={() => {
              setEditModal(false);
              setEditingNote(null);
              setErrors([]);
            }}>
              Annuler
            </button>
            <button className="btn primary" onClick={updateNote} disabled={submitting}>
              {submitting ? "Modification..." : <><Save size={15} /> Modifier</>}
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
                      setEditingNote({ ...editingNote, note: e.target.value }),
                        setUpdateNoteForm({ ...updateNoteForm, note: e.target.value })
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
            <button className="btn secondary" onClick={() => {
              setConfirmModal(false);
              setNoteToDelete(null);
            }}>
              Annuler
            </button>
            <button className="btn danger" onClick={deleteNote} style={{ background: "#dc3545", color: "white", border: "none" }}>
              <Trash size={15} />
              Supprimer
            </button>
          </>
        }
      >
        <p style={{ margin: "20px 0" }}>
          Êtes-vous sûr de vouloir supprimer cette note ? Cette action est irréversible.
        </p>
      </Modal>
    </div>
  );
}