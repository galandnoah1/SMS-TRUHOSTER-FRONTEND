// src/api/client.js
import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:8084",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// ============================================
// CLASSROOMS API
// ============================================
export const classroomApi = {
  // GET /api/v1/classrooms/{id} - Récupérer une classe par son id
  getClassroom: (id) => api.get(`/api/v1/classrooms/${id}`),

  // PUT /api/v1/classrooms/{id} - Mettre à jour une classe
  updateClassroom: (id, data) => api.put(`/api/v1/classrooms/${id}`, data),

  // DELETE /api/v1/classrooms/{id} - Supprimer une classe
  deleteClassroom: (id) => api.delete(`/api/v1/classrooms/${id}`),

  // GET /api/v1/classrooms - Lister toutes les classes
  getClassrooms: () => api.get("/api/v1/classrooms"),

  // POST /api/v1/classrooms - Créer une classe
  postClassroom: (data) => api.post("/api/v1/classrooms", data),

  // GET /api/v1/classrooms/section/{section} - Lister les classes par section
  getClassroomsBySection: (section) =>
    api.get(`/api/v1/classrooms/section/${section}`),
};

// ============================================
// STUDENTS API
// ============================================
export const studentApi = {
  // GET /api/v1/students/{id} - Récupérer un étudiant par son id
  getStudent: (id) => api.get(`/api/v1/students/${id}`),

  // PUT /api/v1/students/{id} - Mettre à jour un étudiant
  updateStudent: (id, data) => api.put(`/api/v1/students/${id}`, data),

  // DELETE /api/v1/students/{id} - Supprimer un étudiant
  deleteStudent: (id) => api.delete(`/api/v1/students/${id}`),

  // GET /api/v1/students - Lister tous les étudiants
  getStudents: () => api.get("/api/v1/students"),

  // POST /api/v1/students - Créer un étudiant
  postStudent: (data) => api.post("/api/v1/students", data),

  // GET /api/v1/students/classroom/{classroomId} - Lister les étudiants par classe
  getStudentsByClassroom: (classroomId) =>
    api.get(`/api/v1/students/classroom/${classroomId}`),
};

// ============================================
// SUBJECTS API
// ============================================
export const subjectApi = {
  // GET /api/v1/subjects/{id} - Récupérer une matière par son id
  getSubject: (id) => api.get(`/api/v1/subjects/${id}`),

  // PUT /api/v1/subjects/{id} - Mettre à jour une matière
  updateSubject: (id, data) => api.put(`/api/v1/subjects/${id}`, data),

  // DELETE /api/v1/subjects/{id} - Supprimer une matière
  deleteSubject: (id) => api.delete(`/api/v1/subjects/${id}`),

  // GET /api/v1/subjects - Lister toutes les matières
  getSubjects: () => api.get("/api/v1/subjects"),

  // POST /api/v1/subjects - Créer une matière
  postSubject: (data) => api.post("/api/v1/subjects", data),

  // POST /api/v1/subjects/coefficients - Associer une matière à une classe
  addCoefficient: (data) => api.post("/api/v1/subjects/coefficients", data),

  // PATCH /api/v1/subjects/coefficients/{id} - Modifier le coefficient
  updateCoefficient: (id, data) =>
    api.patch(`/api/v1/subjects/coefficients/${id}`, data),

  // GET /api/v1/subjects/section/{section} - Lister les matières par section
  getSubjectsBySection: (section) =>
    api.get(`/api/v1/subjects/section/${section}`),

  // GET /api/v1/subjects/classroom/{classroomId} - Lister les matières d'une classe
  getClassroomSubjects: (classroomId) =>
    api.get(`/api/v1/subjects/classroom/${classroomId}`),
};

// ============================================
// TEACHERS API
// ============================================
export const teacherApi = {
  // GET /api/v1/teachers/{id} - Récupérer un professeur par son id
  getTeacher: (id) => api.get(`/api/v1/teachers/${id}`),

  // PUT /api/v1/teachers/{id} - Mettre à jour un professeur
  updateTeacher: (id, data) => api.put(`/api/v1/teachers/${id}`, data),

  // DELETE /api/v1/teachers/{id} - Supprimer un professeur
  deleteTeacher: (id) => api.delete(`/api/v1/teachers/${id}`),

  // GET /api/v1/teachers - Lister tous les professeurs
  getTeachers: () => api.get("/api/v1/teachers"),

  // POST /api/v1/teachers - Créer un professeur
  addTeacher: (data) => api.post("/api/v1/teachers", data),

  // GET /api/v1/teachers/classroom/{classroomId} - Lister les professeurs d'une classe
  getClassTeachers: (classroomId) =>
    api.get(`/api/v1/teachers/classroom/${classroomId}`),

  // POST /api/v1/teachers/affectations - Affecter un professeur (de la doc)
  addAffectation: (data) => api.post("/api/v1/teachers/affectations", data),

  // DELETE /api/v1/teachers/affectations/{id} - Supprimer une affectation (de la doc)
  deleteAffectation: (id) => api.delete(`/api/v1/teachers/affectations/${id}`),
};

// ============================================
// NOTES API
// ============================================
export const noteApi = {
  // GET /api/v1/notes/{id} - Récupérer une note par son id
  getNote: (id) => api.get(`/api/v1/notes/${id}`),

  // PUT /api/v1/notes/{id} - Modifier une note
  updateNote: (id, data) => api.put(`/api/v1/notes/${id}`, data),

  // DELETE /api/v1/notes/{id} - Supprimer une note
  deleteNote: (id) => api.delete(`/api/v1/notes/${id}`),

  // GET /api/v1/notes - Lister toutes les notes
  getNotes: () => api.get("/api/v1/notes"),

  // POST /api/v1/notes - Enregistrer une note
  addNote: (data) => api.post("/api/v1/notes", data),

  // POST /api/v1/notes/bulk - Enregistrer plusieurs notes en masse
  addBulkNotes: (data) => api.post("/api/v1/notes/bulk", data),

  // GET /api/v1/notes/search - Lister les notes par classe, matière et évaluation
  searchNotes: (classroomId, subjectId, evaluation) =>
    api.get(
      `/api/v1/notes/search?classroomId=${classroomId}&subjectId=${subjectId}&evaluation=${evaluation}`,
    ),
};

// ============================================
// REPORT CARDS API
// ============================================
export const reportCardApi = {
  // POST /api/v1/reportcards/generate - Générer les bulletins d'une classe
  generateReportCards: (classroomId, trimester) => api.post(`/api/v1/reportcards/generate?classroomId=${classroomId}&trimester=${trimester}`),

  // GET /api/v1/reportcards/{id} - Récupérer un bulletin par son id
  getReportCard: (id) => api.get(`/api/v1/reportcards/${id}`),

  // GET /api/v1/reportcards/student/{studentId}/trimester/{trimester} - Récupérer le bulletin d'un élève par trimestre
  getStudentReportCard: (studentId, trimester) =>
    api.get(`/api/v1/reportcards/student/${studentId}/trimester/${trimester}`),
};

export const printHistoryApi = {
  // POST /api/v1/print-history/reportcards/{reportCardId}/print - Enregistrer l'impression d'un bulletin
  printReportCard: (reportCardId) =>
    api.post(`/api/v1/print-history/reportcards/${reportCardId}/print`),

  // POST /api/v1/print-history/reportcards/{reportCardId}/download - Enregistrer le téléchargement d'un bulletin
  downloadReportCard: (reportCardId) =>
    api.post(`/api/v1/print-history/reportcards/${reportCardId}/download`),

  // GET /api/v1/print-history - Récupérer tout l'historique (générations + impressions + téléchargements)
  getAllHistory: () => api.get(`/api/v1/print-history`),

  // GET /api/v1/print-history/classroom/{classroomId}/trimester/{trimester} - Historique d'une classe par trimestre
  getHistoryByClassroomAndTrimester: (classroomId, trimester) =>
    api.get(`/api/v1/print-history/classroom/${classroomId}/trimester/${trimester}`),

  // GET /api/v1/print-history/search?start=&end= - Filtrer l'historique par plage de dates (ISO)
  searchHistoryByDateRange: (start, end) =>
    api.get(`/api/v1/print-history/search?start=${start}&end=${end}`),

  // GET /api/v1/print-history/classroom/{classroomId}/trimester/{trimester}/total?action= - Total cumulé (PRINTED ou DOWNLOADED)
  getTotalByClassroomTrimesterAndAction: (classroomId, trimester, action) =>
    api.get(`/api/v1/print-history/classroom/${classroomId}/trimester/${trimester}/total?action=${action}`),
};

export const schoolFeeApi = {
  // POST /api/v1/school-fees - Créer une grille de frais
  createSchoolFee: (data) => api.post(`/api/v1/school-fees`, data),

  // PUT /api/v1/school-fees/{id} - Mettre à jour une grille de frais
  updateSchoolFee: (id, data) => api.put(`/api/v1/school-fees/${id}`, data),

  // GET /api/v1/school-fees/{id} - Récupérer une grille de frais par son id
  getSchoolFee: (id) => api.get(`/api/v1/school-fees/${id}`),

  // GET /api/v1/school-fees - Lister toutes les grilles de frais
  getSchoolFees: () => api.get(`/api/v1/school-fees`),

  // GET /api/v1/school-fees/classroom/{classroomId} - Récupérer la grille de frais d'une classe
  getSchoolFeeByClassroom: (classroomId) =>
    api.get(`/api/v1/school-fees/classroom/${classroomId}`),

  // DELETE /api/v1/school-fees/{id} - Supprimer une grille de frais
  deleteSchoolFee: (id) => api.delete(`/api/v1/school-fees/${id}`),
};

export const paymentApi = {
  // POST /api/v1/payments - Enregistrer un paiement
  createPayment: (data) => api.post(`/api/v1/payments`, data),

  // GET /api/v1/payments/student/{studentId} - Lister les paiements d'un élève
  getPaymentsByStudent: (studentId) =>
    api.get(`/api/v1/payments/student/${studentId}`),

  // GET /api/v1/payments/student/{studentId}/summary - Résumé financier d'un élève
  getPaymentSummary: (studentId) =>
    api.get(`/api/v1/payments/student/${studentId}/summary`),
};

// ============================================
// EXPORT PAR DÉFAUT
// ============================================
export default {
  api,
  classroomApi,
  studentApi,
  subjectApi,
  teacherApi,
  noteApi,
  reportCardApi,
  printHistoryApi,
  paymentApi,
  schoolFeeApi
};
