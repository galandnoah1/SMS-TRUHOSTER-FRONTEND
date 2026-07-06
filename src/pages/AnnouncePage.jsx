// AnnouncePage.jsx
import { useMemo, useState } from "react";
import { Megaphone, Edit3, Trash, Save, Pin } from "lucide-react";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import "./AnnouncePage.css";

const AUDIENCES = [
  { value: "all", label: "Tout le monde" },
  { value: "eleves", label: "Eleves / Parents" },
  { value: "enseignants", label: "Enseignants" },
];

const PRIORITIES = [
  { value: "normale", label: "Normale" },
  { value: "importante", label: "Importante" },
  { value: "urgente", label: "Urgente" },
];

function AnnouncePage() {
  const [announces, setAnnounces] = useState([]);

  const [modal, setModal] = useState(false);
  const [editData, setEditData] = useState(false);
  const [filterAudience, setFilterAudience] = useState("");

  const [announceForm, setAnnounceForm] = useState({
    title: "",
    content: "",
    audience: "all",
    priority: "normale",
    pinned: false,
  });

  const filteredAnnounces = useMemo(() => {
    const list = filterAudience
      ? announces.filter((a) => a.audience === filterAudience)
      : announces;

    return [...list].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.date) - new Date(a.date);
    });
  }, [announces, filterAudience]);

  const audienceLabel = (value) =>
    AUDIENCES.find((a) => a.value === value)?.label || value;

  const priorityLabel = (value) =>
    PRIORITIES.find((p) => p.value === value)?.label || value;

  const formatDate = (iso) =>
    iso
      ? new Date(iso).toLocaleDateString("fr-FR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
      : "-";

  const openCreateModal = () => {
    setEditData(false);
    setAnnounceForm({
      title: "",
      content: "",
      audience: "all",
      priority: "normale",
      pinned: false,
    });
    setModal(true);
  };

  const openEditModal = (announce) => {
    setEditData(announce);
    setAnnounceForm({
      title: announce.title,
      content: announce.content,
      audience: announce.audience,
      priority: announce.priority,
      pinned: announce.pinned,
    });
    setModal(true);
  };

  const saveAnnounce = () => {
    if (!announceForm.title.trim() || !announceForm.content.trim()) return;

    if (editData) {
      setAnnounces((prev) =>
        prev.map((a) =>
          a.id === editData.id ? { ...a, ...announceForm } : a
        )
      );
    } else {
      setAnnounces((prev) => [
        {
          id: Date.now(),
          date: new Date().toISOString(),
          ...announceForm,
        },
        ...prev,
      ]);
    }

    setModal(false);
    setEditData(false);
  };

  const deleteAnnounce = (id) => {
    setAnnounces((prev) => prev.filter((a) => a.id !== id));
  };

  const togglePin = (id) => {
    setAnnounces((prev) =>
      prev.map((a) => (a.id === id ? { ...a, pinned: !a.pinned } : a))
    );
  };

  return (
    <div className="announce-page">
      <header>
        <div>
          <h1 className="page-title">Publications & annonces</h1>
          <div className="page-sub">{announces.length} publications</div>
        </div>

        <button className="btn primary" onClick={openCreateModal}>
          <Megaphone size={15} />
          <span>Publier une information</span>
        </button>
      </header>

      <div className="section-tabs">
        <button
          className={`btn small${filterAudience === "" ? " active" : ""}`}
          onClick={() => setFilterAudience("")}
        >
          <span>Toutes</span>
        </button>
        {AUDIENCES.map((a) => (
          <button
            key={a.value}
            className={`btn small${filterAudience === a.value ? " active" : ""}`}
            onClick={() => setFilterAudience(a.value)}
          >
            <span>{a.label}</span>
          </button>
        ))}
      </div>

      <main className="card">
        {filteredAnnounces.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            title="Aucune publication"
            description="Publiez une première information pour la communauté scolaire"
          />
        ) : (
          <div className="announce-list">
            {filteredAnnounces.map((announce) => (
              <div key={announce.id} className={`announce-item priority-${announce.priority}`}>
                <div className="announce-item-main">
                  <div className="announce-item-header">
                    {announce.pinned && (
                      <Pin size={13} className="announce-pin-icon" />
                    )}
                    <h3 className="announce-title">{announce.title}</h3>
                    <span className={`badge badge-${announce.priority}`}>
                      {priorityLabel(announce.priority)}
                    </span>
                  </div>

                  <p className="announce-content">{announce.content}</p>

                  <div className="announce-meta">
                    <span>{audienceLabel(announce.audience)}</span>
                    <span className="dot">•</span>
                    <span>{formatDate(announce.date)}</span>
                  </div>
                </div>

                <div className="announce-actions">
                  <Pin
                    size={15}
                    className={announce.pinned ? "pinned" : ""}
                    style={{ cursor: "pointer" }}
                    onClick={() => togglePin(announce.id)}
                  />
                  <Edit3
                    size={15}
                    style={{ cursor: "pointer" }}
                    onClick={() => openEditModal(announce)}
                  />
                  <Trash
                    size={15}
                    color="red"
                    style={{ cursor: "pointer" }}
                    onClick={() => deleteAnnounce(announce.id)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <Modal
          open={modal}
          onClose={() => setModal(false)}
          title={editData ? "Modifier la publication" : "Publier une information"}
          footer={
            <>
              <button className="btn secondary" onClick={() => setModal(false)}>
                Annuler
              </button>
              <button className="btn primary" onClick={saveAnnounce}>
                <Save size={15} />
                {editData ? "Enregistrer" : "Publier"}
              </button>
            </>
          }
        >
          <div className="form-group">
            <label className="form-label">Titre</label>
            <input
              className="form-control"
              placeholder="Ex: Reprise des cours"
              value={announceForm.title}
              onChange={(e) =>
                setAnnounceForm((f) => ({ ...f, title: e.target.value }))
              }
            />
          </div>

          <div className="form-group">
            <label className="form-label">Contenu</label>
            <textarea
              className="form-control announce-textarea"
              placeholder="Redigez le contenu de la publication"
              rows={5}
              value={announceForm.content}
              onChange={(e) =>
                setAnnounceForm((f) => ({ ...f, content: e.target.value }))
              }
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Destinataires</label>
              <select
                className="form-control"
                value={announceForm.audience}
                onChange={(e) =>
                  setAnnounceForm((f) => ({ ...f, audience: e.target.value }))
                }
              >
                {AUDIENCES.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Priorité</label>
              <select
                className="form-control"
                value={announceForm.priority}
                onChange={(e) =>
                  setAnnounceForm((f) => ({ ...f, priority: e.target.value }))
                }
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group announce-pin-toggle">
            <label className="form-label" style={{ marginBottom: 0 }}>
              <input
                type="checkbox"
                checked={announceForm.pinned}
                onChange={(e) =>
                  setAnnounceForm((f) => ({ ...f, pinned: e.target.checked }))
                }
              />
              &nbsp; Epingler cette publication en haut de la liste
            </label>
          </div>
        </Modal>
      </main>
    </div>
  );
}

export default AnnouncePage