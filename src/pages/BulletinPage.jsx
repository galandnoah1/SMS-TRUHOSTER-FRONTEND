import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import { Text, EyeIcon, FileEdit } from "lucide-react";
import BulletinComponent from "../components/BulletinComponent";
import "./StudentPage.css";
import { classroomApi, evaluationApi } from "../api/client";

// Config des groupes de matières (à terme, à faire venir de l'API/BDD
// plutôt que codée en dur ici).
const GROUPES_MATIERES = [
  {
    titre: "GROUPE A : MATIERES LITTERAIRES",
    matieres: [
      "Langue Francaise",
      "Anglais",
      "Education à la citoyenneté",
      "Litterature",
      "Géographie",
      "Histoire",
      "Philosophie",
    ],
  },
  {
    titre: "GROUPE B : MATIERES SCIENTIFIQUES",
    matieres: ["Mathématique", "Informatique", "SVTEEHB", "Physique", "Chimie"],
  },
  {
    titre: "GROUPE C : MATIERES PRATIQUES",
    matieres: ["EPS"],
  },
];

// Coefficients "réalistes" par matière, utilisés uniquement par le
// générateur de mock ci-dessous (cf. getMockStudentNotes).
const COEFFICIENTS_MATIERES = {
  "Langue Francaise": 2,
  Anglais: 3,
  "Education à la citoyenneté": 2,
  Litterature: 2,
  Géographie: 2,
  Histoire: 2,
  Philosophie: 2,
  Mathématique: 5,
  Informatique: 3,
  SVTEEHB: 6,
  Physique: 3,
  Chimie: 3,
  EPS: 2,
};

const APPRECIATIONS_POSSIBLES = [
  "Non acquis (NA)",
  "En cours d'acquisition (ECA)",
  "Acquis (A)",
  "Bien acquis (BA)",
];

const ENSEIGNANTS_MOCK = [
  "Dr. ABANDA",
  "M. SAHA",
  "Mme TJOL",
  "Mme MOLLE",
  "M. NGOM",
  "M. YOSSA",
  "M. NOUMBISSI",
  "Mme MEUPIA",
  "M. DZUYA",
  "M. TEWELE",
  "M. TCHOUAMO",
];

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pickRandom = (arr) => arr[randomInt(0, arr.length - 1)];

/**
 * TEMPORAIRE : génère des notes fictives pour un élève tant que l'endpoint
 * réel (evaluationApi.getStudentNotes) n'est pas disponible côté backend.
 * Retourne exactement la forme attendue de la vraie API :
 * { [nomMatiere]: { cci, cc2, coef, appreciation, enseignant } }
 *
 * TODO: supprimer cette fonction et rebrancher `evaluationApi.getStudentNotes`
 * dès que l'endpoint sera prêt côté backend.
 */
function getMockStudentNotes() {
  const toutesLesMatieres = GROUPES_MATIERES.flatMap((g) => g.matieres);

  return toutesLesMatieres.reduce((notes, nom) => {
    notes[nom] = {
      cci: randomInt(4, 18),
      cc2: randomInt(4, 18),
      coef: COEFFICIENTS_MATIERES[nom] ?? 2,
      appreciation: pickRandom(APPRECIATIONS_POSSIBLES),
      enseignant: pickRandom(ENSEIGNANTS_MOCK),
    };
    return notes;
  }, {});
}

/**
 * Construit l'objet `bulletin` attendu par <BulletinComponent /> à partir
 * d'un élève et de ses notes brutes renvoyées par l'API.
 *
 * `notesParMatiere` : { [nomMatiere]: { cci, cc2, coef, appreciation, enseignant } }
 */
function buildBulletinData({ student, notesParMatiere = {}, evaluation, classroomLabel }) {
  const groupes = GROUPES_MATIERES.map((groupe) => ({
    titre: groupe.titre,
    matieres: groupe.matieres.map((nom) => ({
      nom,
      ...(notesParMatiere[nom] || {}),
    })),
  }));

  return {
    etablissement: {
      nomFr: "MD BILINGUAL COLLEGE",
      nomEn: "MD BILINGUAL COLLEGE",
      ministereFr: "MINISTERE DES ENSEIGNEMENTS SECONDAIRES",
      ministereEn: "MINISTRY OF SECONDARY EDUCATION",
      bpFr: "B.P. : 4808 Yaoundé 5  Tél : 677 25 15 68/691 72 24 98",
      bpEn: "P.O. Box : 4808 Yaoundé 5 Phone : 677 25 15 68/691 72 24 98",
      email: "E-mail md_bilingualcollege@yahoo.com",
      quartier: "Quartier Eleveur Carrefour Balla",
    },
    trimestre: evaluation?.name?.toUpperCase() || "",
    anneeScolaire: evaluation?.anneeScolaire || "",
    eleve: {
      nom: `${student.lastname?.toUpperCase() || ""} ${student.firstname?.toUpperCase() || ""}`.trim(),
      dateLieuNaissance: student.dateLieuNaissance,
      adresse: student.adresse,
      matricule: student.matricule,
      classe: classroomLabel,
      section: student.section,
      effectif: student.effectifClasse,
      redoublant: student.redoublant,
    },
    groupes,
    conduite: student.conduite || {},
    performanceClasse: student.performanceClasse || {},
    travailEleve: student.travailEleve || {},
    appreciationGenerale: student.appreciationGenerale || "",
    dateEdition: new Date().toLocaleDateString("fr-FR"),
  };
}

export default function BulletinPage() {
  const [errors, setErrors] = useState([]);

  // Sélection classe / évaluation
  const [classrooms, setClassrooms] = useState([]);
  const [classroom, setClassroom] = useState(0);
  const [evaluations, setEvaluations] = useState([]);
  const [evaluationId, setEvaluationId] = useState(0);

  // Élèves de la classe sélectionnée
  const [students, setStudents] = useState([]);

  // Élève actuellement affiché dans l'aperçu du bulletin
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [bulletinData, setBulletinData] = useState(null);
  const [view, setView] = useState(false);

  const getClassrooms = async () => {
    try {
      const response = await classroomApi.getClassrooms();
      if (response.data.success) {
        setClassrooms(response.data.data);
      } else {
        setErrors((err) => [...err, response.data.data]);
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  const getEvaluations = async () => {
    try {
      const response = await evaluationApi.getEvaluations();
      setEvaluations(response.data);
    } catch (error) {
      console.log(error.message);
    }
  };

  const getStudents = async (id) => {
    try {
      const response = await classroomApi.getStudents(id);
      setStudents(response.data);
    } catch (error) {
      setErrors((err) => [...err, error.message]);
      console.log(error.message);
    }
  };

  useEffect(() => {
    getClassrooms();
    getEvaluations();
  }, []);

  // Prépare les données pour <BulletinComponent /> à partir de l'élève
  // sélectionné.
  //
  // ⚠️ L'endpoint `evaluationApi.getStudentNotes` n'est pas encore prêt
  // côté backend : on utilise donc `getMockStudentNotes()` en attendant.
  // Une fois l'API disponible, il suffira de remplacer l'appel mock par :
  //
  //   const response = await evaluationApi.getStudentNotes(student.id, evaluationId);
  //   const notesParMatiere = response.data;
  //
  const handleViewBulletin = async (student) => {
    try {
      // TODO: remplacer par l'appel réel dès que l'API des notes est prête.
      const notesParMatiere = getMockStudentNotes();

      const evaluation = evaluations.find((e) => e.id === Number(evaluationId));
      const classroomLabel = classrooms.find(
        (c) => c.id === Number(classroom)
      )?.name?.toUpperCase();

      const data = buildBulletinData({
        student,
        notesParMatiere,
        evaluation,
        classroomLabel,
      });

      setSelectedStudent(student);
      setBulletinData(data);
      setView(true);
    } catch (error) {
      setErrors((err) => [...err, error.message]);
      console.log(error.message);
    }
  };

  return (
    <div className="subject-page">
      <header>
        <div>
          <h1 className="page-title">Gestion des bulletins</h1>
        </div>
      </header>

      <main
        style={{
          display: "flex",
          gap: "10px",
          flexDirection: "column",
        }}
      >
        <div className="card" style={{ flex: "1" }}>
          <div className="card-header">
            <p>Genération des bulletins</p>
            <div>
              <button className="btn primary">Genérer</button>
            </div>
          </div>

          <div className="card-body" style={{ paddingBottom: 0 }}>
            <div className="toolbar">
              <select
                className="toolbar-select"
                value={classroom}
                onChange={(e) => {
                  getStudents(e.target.value);
                  setClassroom(e.target.value);
                }}
              >
                <option value="0">Choisir une classe</option>
                {classrooms.map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.name.toUpperCase()}
                  </option>
                ))}
              </select>

              <select
                className="toolbar-select"
                value={evaluationId}
                onChange={(e) => setEvaluationId(e.target.value)}
              >
                <option value="0">Choisir une evaluation</option>
                {evaluations.map((evaluation) => (
                  <option value={evaluation.id} key={evaluation.id}>
                    {evaluation.name.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {students.length === 0 ? (
            <EmptyState
              icon={Text}
              title="Veuillez choisir une classe et une evaluation"
            />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Voir</th>
                    <th>Modifier</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td style={{ fontWeight: "bold" }}>
                        {student.lastname.toUpperCase() +
                          " " +
                          student.firstname.toUpperCase()}
                      </td>
                      <td style={{ fontWeight: "bold" }}>
                        <EyeIcon
                          size={16}
                          style={{ cursor: "pointer" }}
                          onClick={() => handleViewBulletin(student)}
                        />
                      </td>
                      <td>
                        <FileEdit size={16} style={{ cursor: "pointer" }} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
<<<<<<< Updated upstream

        {view && bulletinData && (
          <div className="card" style={{ flex: "1" }}>
            <div className="card-header">
              <p>Aperçu du bulletin</p>
              <div>
                <button className="btn primary" onClick={() => window.print()}>
                  Imprimer
                </button>
              </div>
            </div>

            <BulletinComponent bulletin={bulletinData} />
          </div>
        )}
=======
>>>>>>> Stashed changes
      </main>
    </div>
  );
}