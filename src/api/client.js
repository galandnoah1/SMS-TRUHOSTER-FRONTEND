import axios from "axios";

export const api = axios.create({
    baseURL: "http://localhost:8082",
    withCredentials: true,
    headers: "*",
    timeout: 15000
})


export const getAcademicyears = () => api.get("/api/v1/academicyears")

export const classroomApi = {
    getLevels: () => api.get("/api/v1/classrooms/levels"),
    getSections: () => api.get("/api/v1/sections"),
    getSpecialities: () => api.get("/api/v1/classrooms/specialities"),
    getLv2s: () => api.get("/api/v1/classrooms/lv2s"),
    getRepartitions: () => api.get("/api/v1/classrooms/repartitions"),
    postClassroom: (data) => api.post("/api/v1/classrooms", data),
    getClassrooms: () => api.get("/api/v1/classrooms"),
    getStudents: (id) => api.get(`/api/v1/inscriptions/classrooms/${id}/students`),
    deleteClassroom: (id) => api.delete(`/api/v1/classrooms/${id}`)
}

export const studentApi = {
    getStudents: () => api.get("/api/v1/students"),
    postStudent: (data) => api.post("/api/v1/students", data),
    deleteStudent: (id) => api.delete(`/api/v1/students/${id}`)
}

export const subjectApi = {
    getSubjects: () => api.get("/api/v1/subjects"),
    postSubject: (data) => api.post("/api/v1/subjects", data),
    addCoefficient: (data) => api.post("/api/v1/coefficients", data),
    getCoefficients: () => api.get("/api/v1/coefficients")
}

export const teacherApi = {
    getTeachers: () => api.get("/api/v1/teachers"),
    getTeacher: (id) => api.get(`/api/v1/teachers/${id}`),
    addClassroom: (data, id) => api.put(`/api/v1/teachers/${id}`, data),
    addTeacher: (data) => api.post("/api/v1/teachers", data),
    deleteTeacher: (id) => api.delete(`/api/v1/teachers/${id}`),
    getTeacherClassrooms: (id) => api.get(`/api/v1/teachers/${id}/classrooms`)
}

export const evaluationApi = {
    getEvaluations: () => api.get("/api/v1/evaluations"),
    getName: (id) => api.get(`/api/v1/evaluations/${id}`)
}

export const noteApi = {
    addNotes: (data) => api.post("/api/v1/notes/batch", data),
    getNotes: (evaluationId, studentId) => api.get(`/api/v1/notes/evaluations/${evaluationId}/students/${studentId}`),
    getStudentNote: (classroomId, evaluationId, subjectId) => api.get(`/api/v1/notes/classrooms/${classroomId}/evaluations/${evaluationId}/subjects/${subjectId}`)
}

export const bulletinApi = {
    calculateAverage: (studentId, evaluationId)=> api.post(`/api/v1/bulletins/average?studentId=${studentId}&evaluationId=${evaluationId}`),
    getAverage: (studentId, evaluationId) => api.get(`/api/v1/bulletins?studentId=${studentId}&evaluationId=${evaluationId}`),
    setRank: (classroomId, evaluationId, studentId) => api.post(`/api/v1/bulletins/rank?classroomId=${classroomId}&evaluationId=${evaluationId}&studentId=${studentId}`),
    getBulletinData: (studentId, evaluationId) => api.get(`/api/v1/bulletins/data?studentId=${studentId}&evaluationId=${evaluationId}`)
}