import { Layers, Plus, Trash } from "lucide-react";
import "./ClassePage.css";
import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { classroomApi } from "../api/client";

// Définition des énumérations
const ENUMS = {
  SECTIONS: ["ANGLOPHONE", "FRANCOPHONE"],
  LEVELS: [
    "TERMINALE", "PREMIERE", "SECONDE", "TROISIEME", 
    "QUATRIEME", "CINQUIEME", "SIXIEME",
    "FORM1", "FORM2", "FORM3", "FORM4", "FORM5",
    "LOWERSIXTH", "UPPERSIXTH"
  ],
  SPECIALITIES: ["C", "A4", "D"],
  LV2: ["ALL", "ESP"],
  REPARTITIONS: ["A", "B"]
};

export default function ClassePage() {
  const [section_, setSection] = useState("");
  const [modal, setModal] = useState(false);
  const [errors, setErrors] = useState([]);
  const [classes, setClasses] = useState([]);

  // Structure du formulaire avec les valeurs d'énumération
  const [classForm, setClassForm] = useState({
    section: "",
    level: "",
    repartition: "",
    lv2: "",
    speciality: "",
  });

  // Récupérer toutes les classes
  const fetchClassrooms = async () => {
    try {
      const response = await classroomApi.getClassrooms();
      setClasses(response.data.data);
    } catch (error) {
      setErrors((e) => [...e, error.message]);
    }
  };

  // Ajouter une classe
  const addClassroom = async () => {
    try {
      // Vérification des champs obligatoires
      if (!classForm.section || !classForm.level || !classForm.speciality) {
        setErrors(["Veuillez remplir tous les champs obligatoires (section, niveau, série)"]);
        return;
      }

      const response = await classroomApi.postClassroom(classForm);

      if (response.data.success) {
        await fetchClassrooms();
        setModal(false);
        // Réinitialiser le formulaire
        setClassForm({
          section: "",
          level: "",
          repartition: "",
          lv2: "",
          speciality: "",
        });
        setErrors([]);
      } else {
        setErrors([response.data.message || "Erreur lors de la création"]);
      }
    } catch (error) {
      console.error("Erreur lors de l'ajout:", error);
      setErrors([error.message || "Erreur lors de la création"]);
    }
  };

  // Supprimer une classe
  const deleteClassroom = async (id) => {
    try {
      await classroomApi.deleteClassroom(id);
      await fetchClassrooms();
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      setErrors((e) => [...e, error.message]);
    }
  };

  useEffect(() => {
    fetchClassrooms();
  }, []);

  // Filtrage des classes par section
  const filteredClasses = section_ 
    ? classes.filter((classe) => classe.section.toLowerCase() === section_.toLowerCase())
    : classes;

  return (
    <div className="classe-page">
      <header>
        <div>
          <h1 className="page-title">Gestion des classes</h1>
          <div className="page-sub">{classes.length} classes au total</div>
        </div>

        <button
          className="btn primary"
          onClick={() => setModal(true)}
        >
          <Plus size={15} />
          <span>Ajouter une classe</span>
        </button>
      </header>

      <main>
        <section className="card">
          <div className="card-body">
            <div className="section-tabs">
              {/* Bouton pour afficher toutes les classes */}
              <button
                className={`btn small${!section_ ? " active" : ""}`}
                onClick={() => setSection("")}
              >
                <span>Toutes</span>
              </button>
              
              {/* Boutons pour filtrer par section */}
              {ENUMS.SECTIONS.map((section) => (
                <button
                  key={section}
                  className={`btn small${
                    section_.toLowerCase() === section.toLowerCase() ? " active" : ""
                  } ${section.toLowerCase() === "anglophone" ? " anglophone" : " francophone"}`}
                  onClick={() => setSection(section.toLowerCase())}
                >
                  <span>{section.toLowerCase()}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="table-wrap">
            {filteredClasses.length === 0 ? (
              <EmptyState
                icon={Layers}
                title="Aucune classe"
                sub={section_ ? `Aucune classe en section ${section_}` : "Aucune classe disponible"}
              />
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Classe</th>
                    <th>Section</th>
                    <th>Effectif</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredClasses.map((classe) => (
                    <tr key={classe.id}>
                      <td>
                        <span style={{ fontWeight: 700, fontSize: 14 }}>
                          {classe.name}
                        </span>
                      </td>
                      <td>
                        <span>{classe.section.toUpperCase()}</span>
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center" }}>
                          {classe.size || classe.studentCount || 0}
                        </div>
                      </td>
                      <td>
                        <Trash
                          size={15}
                          color="red"
                          style={{ cursor: "pointer" }}
                          onClick={() => deleteClassroom(classe.id)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Modal d'ajout */}
        <Modal
          open={modal}
          onClose={() => {
            setModal(false);
            setErrors([]);
          }}
          title="Ajouter une classe"
          footer={
            <>
              <button className="btn secondary" onClick={() => {
                setModal(false);
                setErrors([]);
              }}>
                Annuler
              </button>
              <button className="btn primary" onClick={addClassroom}>
                <Plus size={15} />
                Ajouter
              </button>
            </>
          }
        >
          <div>
            {/* Affichage des erreurs */}
            {errors.length > 0 && (
              <div className="alert alert-danger" style={{ marginBottom: "15px", padding: "10px", background: "#f8d7da", color: "#721c24", borderRadius: "4px" }}>
                {errors.map((error, index) => (
                  <div key={index}>• {error}</div>
                ))}
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Niveau *</label>
                <select
                  className="form-control"
                  value={classForm.level}
                  onChange={(e) =>
                    setClassForm((prev) => ({
                      ...prev,
                      level: e.target.value,
                    }))
                  }
                >
                  <option value="">Sélectionner un niveau</option>
                  {ENUMS.LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Série *</label>
                <select
                  className="form-control"
                  value={classForm.speciality}
                  onChange={(e) =>
                    setClassForm((prev) => ({
                      ...prev,
                      speciality: e.target.value,
                    }))
                  }
                >
                  <option value="">Sélectionner une série</option>
                  {ENUMS.SPECIALITIES.map((speciality) => (
                    <option key={speciality} value={speciality}>
                      {speciality}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">LV2</label>
                <select
                  className="form-control"
                  value={classForm.lv2}
                  onChange={(e) =>
                    setClassForm((prev) => ({
                      ...prev,
                      lv2: e.target.value,
                    }))
                  }
                >
                  <option value="">Sélectionner une LV2</option>
                  {ENUMS.LV2.map((lv2) => (
                    <option key={lv2} value={lv2}>
                      {lv2}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Section *</label>
                <select
                  className="form-control"
                  value={classForm.section}
                  onChange={(e) =>
                    setClassForm((prev) => ({
                      ...prev,
                      section: e.target.value,
                    }))
                  }
                >
                  <option value="">Sélectionner une section</option>
                  {ENUMS.SECTIONS.map((section) => (
                    <option key={section} value={section}>
                      {section}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Répartition</label>
                <select
                  className="form-control"
                  value={classForm.repartition}
                  onChange={(e) =>
                    setClassForm((prev) => ({
                      ...prev,
                      repartition: e.target.value,
                    }))
                  }
                >
                  <option value="">Sélectionner une répartition</option>
                  {ENUMS.REPARTITIONS.map((repartition) => (
                    <option key={repartition} value={repartition}>
                      {repartition}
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
      </main>
    </div>
  );
}