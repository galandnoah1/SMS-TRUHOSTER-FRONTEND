// SchoolFeePage.jsx
import { useEffect, useMemo, useState } from "react";
import { Wallet, Edit3, Save, CircleCheck, CircleDollarSign } from "lucide-react";
import { classroomApi, getAcademicyears } from "../api/client";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import "./SchoolFeePage.css";

 function SchoolFeePage() {
  const [tab, setTab] = useState("config"); // "config" | "suivi"

  /* ---------- Data commune ---------- */
  const [classes, setClasses] = useState([]);
  const [academicyears, setAcademicyears] = useState([]);
  const [errors, setErrors] = useState([]);

  /* ---------- Config des frais (MOCK LOCAL — endpoint pas encore prêt) ---------- */
  const [modal, setModal] = useState(false);
  const [editData, setEditData] = useState(false);
  const [fees, setFees] = useState([]); // [{ id, classId, classname, inscription, tranche1, tranche2 }]
  const [feeForm, setFeeForm] = useState({
    classId: "",
    inscription: "",
    tranche1: "",
    tranche2: "",
  });

  /* ---------- Suivi des paiements (MOCK LOCAL — endpoint pas encore prêt) ---------- */
  const [suiviClassId, setSuiviClassId] = useState("");
  const [suiviYearId, setSuiviYearId] = useState("");
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]); // [{ id, studentId, classId, academicYearId, tranche, amount, date }]

  const [payModal, setPayModal] = useState(false);
  const [payTarget, setPayTarget] = useState(null); // { student, tranche }
  const [payForm, setPayForm] = useState({ amount: "", date: "" });

  /* ---------- Fetchers réels (ceux qui existent déjà) ---------- */
  const fetchClassrooms = async () => {
    try {
      const response = await classroomApi.getClassrooms();
      setClasses(response.data.data);
    } catch (error) {
      setErrors((e) => [...e, error.message]);
    }
  };

  const fetchAcademicYears = async () => {
    try {
      const response = await getAcademicyears();
      setAcademicyears(response.data);
      const current = response.data.find((y) => y.current) || response.data[0];
      if (current) setSuiviYearId(current.id);
    } catch (error) {
      setErrors((e) => [...e, error.message]);
    }
  };

  const fetchStudentsForSuivi = async (classId) => {
    try {
      const response = await classroomApi.getStudents(classId);
      setStudents(response.data);
    } catch (error) {
      setErrors((e) => [...e, error.message]);
    }
  };

  useEffect(() => {
    fetchClassrooms();
    fetchAcademicYears();
  }, []);

  useEffect(() => {
    if (suiviClassId) fetchStudentsForSuivi(suiviClassId);
    else setStudents([]);
  }, [suiviClassId]);

  /* ---------- Helpers ---------- */
  const formatFCFA = (value) =>
    value === undefined || value === null || value === ""
      ? "-"
      : Number(value).toLocaleString("fr-FR") + " FCFA";

  const feeTotal = (fee) =>
    (Number(fee.inscription) || 0) +
    (Number(fee.tranche1) || 0) +
    (Number(fee.tranche2) || 0);

  const currentClassFee = useMemo(
    () => fees.find((f) => String(f.classId) === String(suiviClassId)),
    [fees, suiviClassId]
  );

  const paidAmount = (studentId, tranche) =>
    payments
      .filter(
        (p) =>
          p.studentId === studentId &&
          p.tranche === tranche &&
          String(p.classId) === String(suiviClassId) &&
          String(p.academicYearId) === String(suiviYearId)
      )
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const dueAmount = (tranche) =>
    currentClassFee ? Number(currentClassFee[tranche]) || 0 : 0;

  const isTranchePaid = (studentId, tranche) =>
    dueAmount(tranche) > 0 && paidAmount(studentId, tranche) >= dueAmount(tranche);

  const studentBalance = (studentId) =>
    ["inscription", "tranche1", "tranche2"].reduce(
      (sum, tranche) => sum + Math.max(dueAmount(tranche) - paidAmount(studentId, tranche), 0),
      0
    );

  /* ---------- Actions config (local uniquement, pas de fetch) ---------- */
  const saveFee = () => {
    if (!feeForm.classId) return;

    const classname = classes.find((c) => String(c.id) === String(feeForm.classId))?.name || "";

    if (editData) {
      setFees((prev) =>
        prev.map((f) => (f.id === editData.id ? { ...f, ...feeForm, classname } : f))
      );
    } else {
      setFees((prev) => [
        ...prev,
        { id: Date.now(), ...feeForm, classname },
      ]);
    }

    setModal(false);
    setEditData(false);
    setFeeForm({ classId: "", inscription: "", tranche1: "", tranche2: "" });
  };

  const openEditModal = (fee) => {
    setEditData(fee);
    setFeeForm({
      classId: fee.classId,
      inscription: fee.inscription,
      tranche1: fee.tranche1,
      tranche2: fee.tranche2,
    });
    setModal(true);
  };

  const openCreateModal = () => {
    setEditData(false);
    setFeeForm({ classId: "", inscription: "", tranche1: "", tranche2: "" });
    setModal(true);
  };

  /* ---------- Actions paiement (local uniquement, pas de fetch) ---------- */
  const openPayModal = (student, tranche) => {
    const due = dueAmount(tranche);
    const paid = paidAmount(student.id, tranche);
    setPayTarget({ student, tranche });
    setPayForm({
      amount: Math.max(due - paid, 0) || "",
      date: new Date().toISOString().slice(0, 10),
    });
    setPayModal(true);
  };

  const savePayment = () => {
    if (!payTarget || !payForm.amount) return;

    setPayments((prev) => [
      ...prev,
      {
        id: Date.now(),
        studentId: payTarget.student.id,
        classId: suiviClassId,
        academicYearId: suiviYearId,
        tranche: payTarget.tranche,
        amount: payForm.amount,
        date: payForm.date,
      },
    ]);

    setPayModal(false);
    setPayTarget(null);
  };

  const trancheLabel = { inscription: "Inscription", tranche1: "Tranche 1", tranche2: "Tranche 2" };

  return (
    <div className="school-fee-page">
      <header>
        <div>
          <h1 className="page-title">Gestion des frais scolaires</h1>
          <div className="page-sub">
            {tab === "config"
              ? `${fees.length} classes configurées`
              : `${students.length} eleves suivis`}
          </div>
        </div>

        {tab === "config" && (
          <button className="btn primary" onClick={openCreateModal}>
            <Wallet size={15} />
            <span>Configurer des frais</span>
          </button>
        )}
      </header>

      <div className="section-tabs">
        <button
          className={`btn small${tab === "config" ? " active" : ""}`}
          onClick={() => setTab("config")}
        >
          <span>Configuration des frais</span>
        </button>
        <button
          className={`btn small${tab === "suivi" ? " active" : ""}`}
          onClick={() => setTab("suivi")}
        >
          <span>Suivi des paiements</span>
        </button>
      </div>

      {/* ------------------- ONGLET CONFIGURATION ------------------- */}
      {tab === "config" && (
        <main className="card">
          {fees.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="Aucun frais configuré"
              description="Ajoutez une configuration de frais pour au moins une classe"
            />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Classe</th>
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
                      <td style={{ fontWeight: 600 }}>{fee.classname?.toUpperCase()}</td>
                      <td>{formatFCFA(fee.inscription)}</td>
                      <td>{formatFCFA(fee.tranche1)}</td>
                      <td>{formatFCFA(fee.tranche2)}</td>
                      <td className="fee-total">{formatFCFA(feeTotal(fee))}</td>
                      <td>
                        <div className="table-actions">
                          <Edit3
                            size={15}
                            style={{ cursor: "pointer" }}
                            onClick={() => openEditModal(fee)}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Modal
            open={modal}
            onClose={() => setModal(false)}
            title={editData ? "Modifier les frais de la classe" : "Configurer les frais d'une classe"}
            footer={
              <>
                <button className="btn secondary" onClick={() => setModal(false)}>
                  Annuler
                </button>
                <button className="btn primary" onClick={saveFee}>
                  <Save size={15} />
                  {editData ? "Enregistrer" : "Ajouter"}
                </button>
              </>
            }
          >
            <div className="form-group">
              <label className="form-label">Classe</label>
              <select
                className="form-control"
                value={feeForm.classId}
                onChange={(e) => setFeeForm((f) => ({ ...f, classId: e.target.value }))}
                disabled={!!editData}
              >
                <option value=""></option>
                {classes.map((classe) => (
                  <option key={classe.id} value={classe.id}>
                    {classe.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Inscription (FCFA)</label>
                <input
                  className="form-control"
                  type="number"
                  placeholder="Ex: 15000"
                  value={feeForm.inscription}
                  onChange={(e) => setFeeForm((f) => ({ ...f, inscription: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Tranche 1 (FCFA)</label>
                <input
                  className="form-control"
                  type="number"
                  placeholder="Ex: 25000"
                  value={feeForm.tranche1}
                  onChange={(e) => setFeeForm((f) => ({ ...f, tranche1: e.target.value }))}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Tranche 2 (FCFA)</label>
                <input
                  className="form-control"
                  type="number"
                  placeholder="Ex: 25000"
                  value={feeForm.tranche2}
                  onChange={(e) => setFeeForm((f) => ({ ...f, tranche2: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Total annuel</label>
                <input className="form-control" value={formatFCFA(feeTotal(feeForm))} disabled />
              </div>
            </div>
          </Modal>
        </main>
      )}

      {/* ------------------- ONGLET SUIVI DES PAIEMENTS ------------------- */}
      {tab === "suivi" && (
        <main className="card">
          <div className="card-body" style={{ paddingBottom: 0 }}>
            <div className="toolbar">
              <select
                className="toolbar-select"
                value={suiviClassId}
                onChange={(e) => setSuiviClassId(e.target.value)}
              >
                <option value="">Choisir une classe</option>
                {classes.map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.name.toUpperCase()}
                  </option>
                ))}
              </select>

              <select
                className="toolbar-select"
                value={suiviYearId}
                onChange={(e) => setSuiviYearId(e.target.value)}
              >
                <option value="">Choisir une année académique</option>
                {academicyears.map((year) => (
                  <option value={year.id} key={year.id}>
                    {year.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!suiviClassId || !suiviYearId ? (
            <EmptyState
              icon={CircleDollarSign}
              title="Choisissez une classe et une année académique"
              description="Le suivi des paiements dépend des frais configurés pour cette classe"
            />
          ) : !currentClassFee ? (
            <EmptyState
              icon={Wallet}
              title="Aucun frais configuré pour cette classe"
              description="Allez dans l'onglet Configuration pour définir les montants"
            />
          ) : students.length === 0 ? (
            <EmptyState icon={CircleDollarSign} title="Aucun eleve dans cette classe" />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Eleve</th>
                    <th>Inscription</th>
                    <th>Tranche 1</th>
                    <th>Tranche 2</th>
                    <th>Solde restant</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td style={{ fontWeight: 600 }}>
                        {student.lastname.toUpperCase()} {student.firstname.toUpperCase()}
                      </td>

                      {["inscription", "tranche1", "tranche2"].map((tranche) => {
                        const due = dueAmount(tranche);
                        const paid = paidAmount(student.id, tranche);
                        const paidFully = isTranchePaid(student.id, tranche);

                        return (
                          <td key={tranche}>
                            <button
                              className={`fee-status-btn${paidFully ? " paid" : ""}`}
                              onClick={() => openPayModal(student, tranche)}
                              title={`${formatFCFA(paid)} / ${formatFCFA(due)}`}
                            >
                              {paidFully ? (
                                <CircleCheck size={14} />
                              ) : (
                                null
                              )}
                              <span>
                                {paidFully ? "Payé" : `${formatFCFA(paid)} / ${formatFCFA(due)}`}
                              </span>
                            </button>
                          </td>
                        );
                      })}

                      <td className="fee-total">{formatFCFA(studentBalance(student.id))}</td>
                    </tr>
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
                ? `Paiement — ${trancheLabel[payTarget.tranche]} — ${payTarget.student.lastname.toUpperCase()} ${payTarget.student.firstname.toUpperCase()}`
                : "Paiement"
            }
            footer={
              <>
                <button className="btn secondary" onClick={() => setPayModal(false)}>
                  Annuler
                </button>
                <button className="btn primary" onClick={savePayment}>
                  <Save size={15} />
                  Enregistrer le paiement
                </button>
              </>
            }
          >
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Montant versé (FCFA)</label>
                <input
                  className="form-control"
                  type="number"
                  value={payForm.amount}
                  onChange={(e) => setPayForm((f) => ({ ...f, amount: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Date du paiement</label>
                <input
                  className="form-control"
                  type="date"
                  value={payForm.date}
                  onChange={(e) => setPayForm((f) => ({ ...f, date: e.target.value }))}
                />
              </div>
            </div>
          </Modal>
        </main>
      )}
    </div>
  );
}

export default SchoolFeePage