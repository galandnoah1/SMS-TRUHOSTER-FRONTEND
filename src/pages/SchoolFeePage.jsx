import { useEffect, useMemo, useState } from "react";
import { Wallet, Edit3, Trash2, Save, CircleCheck, CircleDollarSign, ChevronDown, ChevronUp, ClipboardCheck, Check, X } from "lucide-react";
import { classroomApi, studentApi, schoolFeeApi, paymentApi } from "../api/client";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import "./SchoolFeePage.css";
import React from "react";

const TRANCHE_LABEL = { INSCRIPTION: "Inscription", TRANCHE1: "Tranche 1", TRANCHE2: "Tranche 2" };

function formatFCFA(value) {
  return value === undefined || value === null || value === ""
    ? "-"
    : Number(value).toLocaleString("fr-FR") + " FCFA";
}

function formatDate(timestamp) {
  if (!timestamp) return "-";
  return new Date(timestamp).toLocaleDateString("fr-FR");
}

export default function SchoolFeePage() {
  const [tab, setTab] = useState("config"); // "config" | "suivi"
  const [classes, setClasses] = useState([]);
  const [errors, setErrors] = useState([]);

  const fetchClassrooms = async () => {
    try {
      const response = await classroomApi.getClassrooms();
      setClasses(response.data);
    } catch (error) {
      setErrors((e) => [...e, error.response?.data?.error || error.message]);
    }
  };

  useEffect(() => {
    fetchClassrooms();
  }, []);

  return (
    <div className="school-fee-page">
      <header>
        <div>
          <h1 className="page-title">Gestion des frais scolaires</h1>
        </div>
      </header>

      <div className="section-tabs">
        <button className={`btn small${tab === "config" ? " active" : ""}`} onClick={() => setTab("config")}>
          <span>Configuration des frais</span>
        </button>
        <button className={`btn small${tab === "suivi" ? " active" : ""}`} onClick={() => setTab("suivi")}>
          <span>Suivi des paiements</span>
        </button>
      </div>

      {errors.length > 0 && (
        <div className="alert alert-danger" style={{ margin: "15px 0", padding: "10px", background: "#f8d7da", color: "#721c24", borderRadius: "4px" }}>
          {errors.map((error, index) => (
            <div key={index}>• {typeof error === "string" ? error : JSON.stringify(error)}</div>
          ))}
        </div>
      )}

      {tab === "config" ? <ConfigTab classes={classes} /> : <SuiviTab classes={classes} />}
    </div>
  );
}

/* ============================================================
   ONGLET CONFIGURATION
   ============================================================ */
function ConfigTab({ classes }) {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [modalError, setModalError] = useState(null);

  const emptyForm = {
    label: "",
    classroomIds: [],
    inscriptionAmount: "",
    tranche1Amount: "",
    tranche1Deadline: "",
    tranche2Amount: "",
    tranche2Deadline: "",
  };
  const [form, setForm] = useState(emptyForm);

  const fetchFees = async () => {
    setLoading(true);
    try {
      const response = await schoolFeeApi.getSchoolFees();
      setFees(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFees();
  }, []);

  const feeTotal = (fee) =>
    (Number(fee.inscriptionAmount) || 0) + (Number(fee.tranche1Amount) || 0) + (Number(fee.tranche2Amount) || 0);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalError(null);
    setModal(true);
  };

  const openEditModal = (fee) => {
    setEditingId(fee.id);
    setForm({
      label: fee.label || "",
      classroomIds: fee.classrooms.map((c) => c.id),
      inscriptionAmount: fee.inscriptionAmount,
      tranche1Amount: fee.tranche1Amount,
      tranche1Deadline: fee.tranche1Deadline || "",
      tranche2Amount: fee.tranche2Amount,
      tranche2Deadline: fee.tranche2Deadline || "",
    });
    setModalError(null);
    setModal(true);
  };

  const toggleClassroom = (id) => {
    setForm((f) => ({
      ...f,
      classroomIds: f.classroomIds.includes(id)
        ? f.classroomIds.filter((cid) => cid !== id)
        : [...f.classroomIds, id],
    }));
  };

  const saveFee = async () => {
    setModalError(null);

    const payload = {
      label: form.label,
      classroomIds: form.classroomIds,
      inscriptionAmount: Number(form.inscriptionAmount),
      tranche1Amount: Number(form.tranche1Amount),
      tranche1Deadline: form.tranche1Deadline,
      tranche2Amount: Number(form.tranche2Amount),
      tranche2Deadline: form.tranche2Deadline,
    };

    try {
      if (editingId) {
        await schoolFeeApi.updateSchoolFee(editingId, payload);
      } else {
        await schoolFeeApi.createSchoolFee(payload);
      }
      setModal(false);
      await fetchFees();
    } catch (error) {
      setModalError(error.response?.data?.error || "Erreur lors de l'enregistrement");
    }
  };

  const deleteFee = async (fee) => {
    if (!window.confirm(`Supprimer la grille "${fee.label}" ? Cette action est irréversible.`)) return;
    try {
      await schoolFeeApi.deleteSchoolFee(fee.id);
      await fetchFees();
    } catch (error) {
      alert(error.response?.data?.error || "Erreur lors de la suppression");
    }
  };

  return (
    <main className="card">
      <div className="card-header">
        <p><strong>{fees.length} grilles de frais configurées</strong></p>
        <button type="button" className="btn primary" onClick={openCreateModal}>
          <Wallet size={15} />
          <span>Configurer des frais</span>
        </button>
      </div>

      <div className="card-body">
        {loading ? (
          <p>Chargement...</p>
        ) : fees.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="Aucun frais configuré"
            description="Ajoutez une grille de frais pour une ou plusieurs classes"
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Libellé</th>
                  <th>Classes</th>
                  <th>Inscription</th>
                  <th>Tranche 1</th>
                  <th>Tranche 2</th>
                  <th>Total annuel</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {fees.map((fee) => (
                  <tr key={fee.id}>
                    <td style={{ fontWeight: 600 }}>{fee.label}</td>
                    <td>{fee.classrooms?.map((c) => c.name).join(", ")}</td>
                    <td>{formatFCFA(fee.inscriptionAmount)}</td>
                    <td>
                      {formatFCFA(fee.tranche1Amount)}
                      <div style={{ fontSize: "12px", color: "#64748b" }}>Limite : {fee.tranche1Deadline}</div>
                    </td>
                    <td>
                      {formatFCFA(fee.tranche2Amount)}
                      <div style={{ fontSize: "12px", color: "#64748b" }}>Limite : {fee.tranche2Deadline}</div>
                    </td>
                    <td className="fee-total">{formatFCFA(feeTotal(fee))}</td>
                    <td>
                      <div className="table-actions">
                        <Edit3 size={15} style={{ cursor: "pointer" }} onClick={() => openEditModal(fee)} />
                        <Trash2 size={15} style={{ cursor: "pointer" }} onClick={() => deleteFee(fee)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={editingId ? "Modifier la grille de frais" : "Configurer une grille de frais"}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModal(false)}>
              Annuler
            </button>
            <button type="button" className="btn primary" onClick={saveFee}>
              <Save size={15} />
              {editingId ? "Enregistrer" : "Créer"}
            </button>
          </>
        }
      >
        {modalError && (
          <div style={{ marginBottom: "12px", padding: "8px 10px", background: "#f8d7da", color: "#721c24", borderRadius: "4px", fontSize: "13px" }}>
            {modalError}
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Libellé</label>
          <input
            className="form-control"
            type="text"
            placeholder="Ex: Frais 6eme 2026/2027"
            value={form.label}
            onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Classes concernées</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", maxHeight: "150px", overflowY: "auto", padding: "8px", border: "1px solid #e2e8f0", borderRadius: "6px" }}>
            {classes.map((c) => (
              <label key={c.id} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
                <input
                  type="checkbox"
                  checked={form.classroomIds.includes(c.id)}
                  onChange={() => toggleClassroom(c.id)}
                />
                {c.name}
              </label>
            ))}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Inscription (FCFA)</label>
            <input
              className="form-control"
              type="number"
              value={form.inscriptionAmount}
              onChange={(e) => setForm((f) => ({ ...f, inscriptionAmount: e.target.value }))}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Tranche 1 (FCFA)</label>
            <input
              className="form-control"
              type="number"
              value={form.tranche1Amount}
              onChange={(e) => setForm((f) => ({ ...f, tranche1Amount: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Limite Tranche 1</label>
            <input
              className="form-control"
              type="date"
              value={form.tranche1Deadline}
              onChange={(e) => setForm((f) => ({ ...f, tranche1Deadline: e.target.value }))}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Tranche 2 (FCFA)</label>
            <input
              className="form-control"
              type="number"
              value={form.tranche2Amount}
              onChange={(e) => setForm((f) => ({ ...f, tranche2Amount: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Limite Tranche 2</label>
            <input
              className="form-control"
              type="date"
              value={form.tranche2Deadline}
              onChange={(e) => setForm((f) => ({ ...f, tranche2Deadline: e.target.value }))}
            />
          </div>
        </div>
      </Modal>
    </main>
  );
}

/* ============================================================
   ONGLET SUIVI DES PAIEMENTS
   ============================================================ */
function SuiviTab({ classes }) {
  const [classroomId, setClassroomId] = useState("");
  const [loading, setLoading] = useState(false);
  const [notConfigured, setNotConfigured] = useState(false);
  const [rows, setRows] = useState([]); // [{ student, summary }]

  const [expanded, setExpanded] = useState({}); // { [studentId]: bool }
  const [historyByStudent, setHistoryByStudent] = useState({}); // { [studentId]: Payment[] }

  const [payModal, setPayModal] = useState(false);
  const [payTarget, setPayTarget] = useState(null); // { student, summary, type }
  const [payAmount, setPayAmount] = useState("");
  const [payError, setPayError] = useState(null);

  const loadClassData = async (id) => {
    if (!id) {
      setRows([]);
      return;
    }

    setLoading(true);
    setNotConfigured(false);

    try {
      await schoolFeeApi.getSchoolFeeByClassroom(id); // vérifie juste qu'une grille existe
      const studentsResponse = await studentApi.getStudentsByClassroom(id);
      const students = studentsResponse.data;

      const summaries = await Promise.all(
        students.map((s) => paymentApi.getPaymentSummary(s.id).then((r) => r.data))
      );

      setRows(students.map((student, i) => ({ student, summary: summaries[i] })));
    } catch (error) {
      if (error.response?.status === 404) {
        setNotConfigured(true);
        setRows([]);
      } else {
        console.error(error);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClassData(classroomId);
    setExpanded({});
    setHistoryByStudent({});
  }, [classroomId]);

  const totals = useMemo(() => {
    const totalCollected = rows.reduce(
      (sum, r) => sum + r.summary.inscriptionPaid + r.summary.tranche1Paid + r.summary.tranche2Paid,
      0
    );
    const totalDue = rows.reduce(
      (sum, r) => sum + r.summary.inscriptionRequired + r.summary.tranche1Required + r.summary.tranche2Required,
      0
    );
    const rate = totalDue > 0 ? Math.round((totalCollected / totalDue) * 100) : 0;
    return { totalCollected, totalDue, rate };
  }, [rows]);

  const refreshStudentSummary = async (studentId) => {
    const response = await paymentApi.getPaymentSummary(studentId);
    setRows((prev) =>
      prev.map((r) => (r.student.id === studentId ? { ...r, summary: response.data } : r))
    );
  };

  const toggleHistory = async (studentId) => {
    const isOpen = !!expanded[studentId];
    setExpanded((e) => ({ ...e, [studentId]: !isOpen }));

    if (!isOpen && !historyByStudent[studentId]) {
      try {
        const response = await paymentApi.getPaymentsByStudent(studentId);
        setHistoryByStudent((h) => ({ ...h, [studentId]: response.data }));
      } catch (error) {
        console.error(error);
      }
    }
  };

  const openPayModal = (student, summary, type) => {
    const required = summary[`${type.toLowerCase()}Required`];
    const paid = summary[`${type.toLowerCase()}Paid`];
    const remaining = Math.max(required - paid, 0);

    setPayTarget({ student, summary, type });
    setPayAmount(type === "INSCRIPTION" ? required : remaining);
    setPayError(null);
    setPayModal(true);
  };

  const savePayment = async () => {
    if (!payTarget) return;
    setPayError(null);

    try {
      await paymentApi.createPayment({
        studentId: payTarget.student.id,
        type: payTarget.type,
        amount: Number(payAmount),
      });
      await refreshStudentSummary(payTarget.student.id);
      setHistoryByStudent((h) => {
        const copy = { ...h };
        delete copy[payTarget.student.id]; // force le rechargement de l'historique au prochain "voir"
        return copy;
      });
      setPayModal(false);
    } catch (error) {
      setPayError(error.response?.data?.error || "Erreur lors de l'enregistrement du paiement");
    }
  };

  const statusBadge = (status) => (
    <span
      className={`fee-status-btn${status === "COMPLETED" ? " paid" : ""}`}
      style={{ cursor: "default" }}
    >
      {status === "COMPLETED" && <CircleCheck size={14} />}
      <span>{status === "COMPLETED" ? "Payé" : "En cours"}</span>
    </span>
  );

  return (
    <main className="card">
      <div className="card-body" style={{ paddingBottom: 0 }}>
        <div className="toolbar">
          <select className="toolbar-select" value={classroomId} onChange={(e) => setClassroomId(e.target.value)}>
            <option value="">Choisir une classe</option>
            {classes.map((c) => (
              <option value={c.id} key={c.id}>{c.name.toUpperCase()}</option>
            ))}
          </select>
        </div>

        {rows.length > 0 && (
          <div style={{ display: "flex", gap: "24px", padding: "12px 0", fontSize: "14px" }}>
            <span><strong>Collecté :</strong> {formatFCFA(totals.totalCollected)}</span>
            <span><strong>Attendu :</strong> {formatFCFA(totals.totalDue)}</span>
            <span><strong>Taux de recouvrement :</strong> {totals.rate}%</span>
          </div>
        )}
      </div>

      {!classroomId ? (
        <EmptyState icon={ClipboardCheck} title="Choisissez une classe" description="Le suivi dépend de la grille de frais configurée pour cette classe" />
      ) : loading ? (
        <p style={{ padding: "20px" }}>Chargement...</p>
      ) : notConfigured ? (
        <EmptyState icon={Wallet} title="Aucun frais configuré pour cette classe" description="Allez dans l'onglet Configuration pour définir les montants" />
      ) : rows.length === 0 ? (
        <EmptyState icon={CircleDollarSign} title="Aucun élève dans cette classe" />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th></th>
                <th>Élève</th>
                <th>Inscription</th>
                <th>Tranche 1</th>
                <th>Tranche 2</th>
                <th>Éligibilité T1</th>
                <th>Éligibilité T2/T3</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ student, summary }) => (
                <React.Fragment key={student.id}>
                  <tr>
                    <td>
                      <button type="button" className="btn secondary" onClick={() => toggleHistory(student.id)} title="Historique">
                        {expanded[student.id] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      {student.lastname.toUpperCase()} {student.firstname.toUpperCase()}
                    </td>

                    {["INSCRIPTION", "TRANCHE1", "TRANCHE2"].map((type) => {
                      const key = type.toLowerCase();
                      const status = summary[`${key}Status`];
                      const disabled = status === "COMPLETED";
                      return (
                        <td key={type}>
                          <button
                            type="button"
                            className={`fee-status-btn${status === "COMPLETED" ? " paid" : ""}`}
                            onClick={() => !disabled && openPayModal(student, summary, type)}
                            disabled={disabled}
                            title={`${formatFCFA(summary[`${key}Paid`])} / ${formatFCFA(summary[`${key}Required`])}`}
                          >
                            {status === "COMPLETED" && <CircleCheck size={14} />}
                            <span>
                              {status === "COMPLETED"
                                ? "Payé"
                                : `${formatFCFA(summary[`${key}Paid`])} / ${formatFCFA(summary[`${key}Required`])}`}
                            </span>
                          </button>
                        </td>
                      );
                    })}

                    <td>{summary.eligibleForTrimester1 ? <Check color="green" size={18}/> : <X color="red" size={18}/>}</td>
                    <td>{summary.eligibleForTrimester2AndTrimester3 ? <Check color="green" size={18}/> : <X color="red" size={18}/>}</td>
                  </tr>

                  {expanded[student.id] && (
                    <tr>
                      <td colSpan={7} style={{ background: "#f8fafc", padding: "10px 20px" }}>
                        {!historyByStudent[student.id] ? (
                          <span>Chargement de l'historique...</span>
                        ) : historyByStudent[student.id].length === 0 ? (
                          <span>Aucun paiement enregistré</span>
                        ) : (
                          <table className="table" style={{ background: "white" }}>
                            <thead>
                              <tr>
                                <th>Type</th>
                                <th>Montant</th>
                                <th>Statut</th>
                                <th>Date</th>
                              </tr>
                            </thead>
                            <tbody>
                              {historyByStudent[student.id].map((p) => (
                                <tr key={p.id}>
                                  <td>{TRANCHE_LABEL[p.type] || p.type}</td>
                                  <td>{formatFCFA(p.amount)}</td>
                                  <td>{statusBadge(p.status)}</td>
                                  <td>{formatDate(p.paymentDate)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={payModal}
        onClose={() => setPayModal(false)}
        title={
          payTarget
            ? `Paiement — ${TRANCHE_LABEL[payTarget.type]} — ${payTarget.student.lastname.toUpperCase()} ${payTarget.student.firstname.toUpperCase()}`
            : "Paiement"
        }
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setPayModal(false)}>
              Annuler
            </button>
            <button type="button" className="btn primary" onClick={savePayment}>
              <Save size={15} />
              Enregistrer le paiement
            </button>
          </>
        }
      >
        {payError && (
          <div style={{ marginBottom: "12px", padding: "8px 10px", background: "#f8d7da", color: "#721c24", borderRadius: "4px", fontSize: "13px" }}>
            {payError}
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Montant (FCFA)</label>
          <input
            className="form-control"
            type="number"
            value={payAmount}
            disabled={payTarget?.type === "INSCRIPTION"}
            max={
              payTarget && payTarget.type !== "INSCRIPTION"
                ? payTarget.summary[`${payTarget.type.toLowerCase()}Required`] -
                  payTarget.summary[`${payTarget.type.toLowerCase()}Paid`]
                : undefined
            }
            onChange={(e) => setPayAmount(e.target.value)}
          />
          {payTarget?.type === "INSCRIPTION" && (
            <div style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>
              L'inscription doit être payée en une seule fois, montant exact.
            </div>
          )}
        </div>
      </Modal>
    </main>
  );
}