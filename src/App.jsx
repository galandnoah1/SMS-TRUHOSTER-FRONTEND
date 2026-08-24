// src/App.jsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import DashboardLayout from "./layouts/DashboardLayout";
import HomePage from "./pages/HomePage";
import ClassePage from "./pages/ClassePage";
import StudentPage from "./pages/StudentPage";
import SubjectPage from "./pages/SubjectPage";
import TeacherPage from "./pages/TeacherPage";
import NotePage from "./pages/NotePage";
import BulletinPage from "./pages/BulletinPage";
import SchoolFeePage from "./pages/SchoolFeePage";
import AnnouncePage from "./pages/AnnouncePage";
import "./styles/global.css";
import PrintPage from "./pages/PrintPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<HomePage />} />
          <Route path="home" element={<HomePage />} />
          <Route path="classes" element={<ClassePage />} />
          <Route path="eleves" element={<StudentPage />} />
          <Route path="matieres" element={<SubjectPage />} />
          <Route path="enseignants" element={<TeacherPage />} />
          <Route path="notes" element={<NotePage />} />
          <Route path="bulletins" element={<BulletinPage />} />
          <Route path="scolarite" element={<SchoolFeePage />} />
          <Route path="annonces" element={<AnnouncePage />} />
          <Route path="print/:id" element={<PrintPage />}/>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}