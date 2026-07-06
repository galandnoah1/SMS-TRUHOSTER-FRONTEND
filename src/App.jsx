import { useState } from "react";
import DashBoardLayout from "./layouts/DashBoardLayout";
import ClassePage from "./pages/ClassePage";
import HomePage from "./pages/HomePage";
import './styles/global.css'
import StudentPage from "./pages/StudentPage";
import SubjectPage from "./pages/SubjectPage";
import TeacherPage from "./pages/TeacherPage";
import NotePage from "./pages/NotePage";
import BulletinPage from "./pages/BulletinPage";
import SchoolFeePage from "./pages/SchoolFeePage";
import AnnouncePage from "./pages/AnnouncePage";



function App() {

  const pages = {
    "acceuil": <HomePage />,
    "classes": <ClassePage />,
    "eleves": <StudentPage />,
    "matieres": <SubjectPage />,
    "enseignants": <TeacherPage />,
    "notes": <NotePage />,
    "bulletins": <BulletinPage />,
    "scolarite": <SchoolFeePage />,
    "annonces": <AnnouncePage />
  }

  const [page, setPage] = useState("acceuil")

  const changePage = (page_) => {
    setPage(page_)
  }

  return (
    <>
      <DashBoardLayout
        children={pages[page]}
        navigate={changePage}
      />
      
    </>
  );
}

export default App