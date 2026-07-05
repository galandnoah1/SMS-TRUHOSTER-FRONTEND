import "./BulletinComponent.css";

/**
 * BulletinComponent
 * ------------------
 * Composant "pur" (aucun fetch, aucun state global) : il reçoit toutes les
 * données via la prop `bulletin` et se contente de les afficher.
 * La récupération des données (élève, notes, évaluation choisie, etc.)
 * reste de la responsabilité de la page parente (ex: BulletinPage.jsx),
 * qui construit l'objet `bulletin` puis fait :
 *
 *   <BulletinComponent bulletin={bulletinData} />
 *
 * Forme attendue de `bulletin` (voir aussi buildEmptyBulletin ci-dessous
 * pour un exemple complet) :
 *
 * {
 *   etablissement: {
 *     nomFr, nomEn, devise, ministereFr, ministereEn,
 *     bpFr, bpEn, email, quartier, logoUrl
 *   },
 *   trimestre: "TRIMESTRE N° I",
 *   anneeScolaire: "2025/2026",
 *   eleve: {
 *     nom, dateLieuNaissance, adresse, matricule,
 *     classe, section, effectif, redoublant
 *   },
 *   groupes: [
 *     {
 *       titre: "GROUPE A : MATIERES LITTERAIRES",
 *       matieres: [
 *         { nom, cci, cc2, coef, appreciation, enseignant }
 *       ]
 *     },
 *     ...
 *   ],
 *   conduite: {
 *     retardJust, retardNonJust, absJust, absNonJust,
 *     avertissement, blame, exclusion
 *   },
 *   performanceClasse: { moyGenerale, moyennePremier, moyenneDernier },
 *   travailEleve: {
 *     moyenneCC1, moyenneCC2, moyenneTrimestre,
 *     rangTrimestriel, tableauHonneur
 *   },
 *   appreciationGenerale: "Non acquis (NA)",
 *   dateEdition: "5/7/2026",
 * }
 */

// ---------------------------------------------------------------------------
// Helpers de calcul (aucune valeur codée en dur : tout est dérivé des notes)
// ---------------------------------------------------------------------------

const round2 = (n) => Math.round(n * 100) / 100;

/** Moyenne d'une matière à partir de CCI (50%) et CC2 (50%). */
function moyenneMatiere(matiere) {
  const cci = Number(matiere.cci) || 0;
  const cc2 = Number(matiere.cc2) || 0;
  return round2((cci + cc2) / 2);
}

/** Note x Coef pour une matière. */
function noteCoefMatiere(matiere) {
  const coef = Number(matiere.coef) || 0;
  return round2(moyenneMatiere(matiere) * coef);
}

/** Totaux (coef total, somme note x coef, moyenne du groupe) pour un groupe de matières. */
function statsGroupe(matieres = []) {
  const totalCoef = matieres.reduce((sum, m) => sum + (Number(m.coef) || 0), 0);
  const totalNoteCoef = matieres.reduce((sum, m) => sum + noteCoefMatiere(m), 0);
  const moyenne = totalCoef > 0 ? round2(totalNoteCoef / totalCoef) : 0;
  return { totalCoef, totalNoteCoef, moyenne };
}

/** Totaux généraux (tous groupes confondus). */
function statsGenerales(groupes = []) {
  return groupes.reduce(
    (acc, g) => {
      const { totalCoef, totalNoteCoef } = statsGroupe(g.matieres);
      return {
        totalCoef: acc.totalCoef + totalCoef,
        totalNoteCoef: acc.totalNoteCoef + totalNoteCoef,
      };
    },
    { totalCoef: 0, totalNoteCoef: 0 }
  );
}

// ---------------------------------------------------------------------------
// Sous-composants
// ---------------------------------------------------------------------------

function BulletinHeader({ etablissement, trimestre, anneeScolaire }) {
  const e = etablissement || {};
  return (
    <div className="bulletin-header">
      <div className="bulletin-header-col">
        <p className="bh-title">REPUBLIQUE DU CAMEROUN</p>
        <p className="bh-devise">{e.deviseFr || "Paix - Travail - Patrie"}</p>
        <p className="bh-ministere">
          {e.ministereFr || "MINISTERE DES ENSEIGNEMENTS SECONDAIRES"}
        </p>
        <p className="bh-etab">{e.nomFr || e.nom}</p>
        <p className="bh-contact">{e.bpFr}</p>
        <p className="bh-contact">{e.email}</p>
      </div>

      <div className="bulletin-header-logo">
        {e.logoUrl ? (
          <img src={e.logoUrl} alt="Logo établissement" />
        ) : (
          <div className="bh-logo-placeholder" aria-hidden="true" />
        )}
      </div>

      <div className="bulletin-header-col bulletin-header-col--right">
        <p className="bh-title">REPUBLIC OF CAMEROON</p>
        <p className="bh-devise">{e.deviseEn || "Peace - Work - Fatherland"}</p>
        <p className="bh-ministere">
          {e.ministereEn || "MINISTRY OF SECONDARY EDUCATION"}
        </p>
        <p className="bh-etab">{e.nomEn || e.nom}</p>
        <p className="bh-contact">{e.bpEn}</p>
        <p className="bh-contact">{e.email}</p>
      </div>

      <div className="bulletin-header-full">
        <p className="bh-quartier">{e.quartier}</p>
        <p className="bh-doc-title">BULLETIN DE NOTES</p>
        <p className="bh-trimestre">{trimestre}</p>
        <p className="bh-annee">ANNEE SCOLAIRE: {anneeScolaire}</p>
      </div>
    </div>
  );
}

function BulletinStudentInfo({ eleve }) {
  const el = eleve || {};
  return (
    <div className="bulletin-student">
      <div className="bs-row bs-row--photo">
        <div className="bs-field bs-field--nom">
          <span className="bs-label">Noms et Prénoms :</span>
          <span className="bs-value bs-value--strong">{el.nom}</span>
        </div>

      </div>

      <div className="bs-row">
        <div className="bs-field">
          <span className="bs-label">Date et lieu de naissance :</span>
          <span className="bs-value">{el.dateLieuNaissance}</span>
        </div>
        <div className="bs-field">
          <span className="bs-label">Adresse :</span>
          <span className="bs-value">{el.adresse}</span>
        </div>
      </div>

      <div className="bs-row">
        <div className="bs-field">
          <span className="bs-label">Effectif :</span>
          <span className="bs-value">{el.effectif}</span>
        </div>
        <div className="bs-field">
          <span className="bs-label">Matricule :</span>
          <span className="bs-value">{el.matricule}</span>
        </div>
      </div>

      <div className="bs-row">
        <div className="bs-field">
          <span className="bs-label">Classe :</span>
          <span className="bs-value">
            {el.classe} {el.section ? `Section: ${el.section}` : ""}
          </span>
        </div>
        <div className="bs-field">
          <span className="bs-label">Redoublant :</span>
          <span className="bs-value">{el.redoublant ? "Oui" : "Non"}</span>
        </div>
      </div>
    </div>
  );
}

function DisciplineHeaderRow() {
  return (
    <div className="bulletin-row bulletin-row--head">
      <div className="b-cell b-cell--head">DISCIPLINES</div>
      <div className="b-cell b-cell--head">CCI 50%</div>
      <div className="b-cell b-cell--head">CC2 50%</div>
      <div className="b-cell b-cell--head">MOY /20</div>
      <div className="b-cell b-cell--head">COEF.</div>
      <div className="b-cell b-cell--head">NOTE X COEF.</div>
      <div className="b-cell b-cell--head">APPRECIATION DES COMPETENCES</div>
      <div className="b-cell b-cell--head">NOM ET SIGN ENSEIGNANT</div>
    </div>
  );
}

function GroupeMatieres({ groupe }) {
  const { totalCoef, totalNoteCoef, moyenne } = statsGroupe(groupe.matieres);

  return (
    <>
      <div className="bulletin-row bulletin-row--group">
        <div className="b-cell b-cell--group">{groupe.titre}</div>
      </div>

      {groupe.matieres.map((matiere, idx) => (
        <div className="bulletin-row" key={matiere.id || `${groupe.titre}-${idx}`}>
          <div className="b-cell">{matiere.nom}</div>
          <div className="b-cell b-cell--num">{matiere.cci ?? "-"}</div>
          <div className="b-cell b-cell--num">{matiere.cc2 ?? "-"}</div>
          <div className="b-cell b-cell--num">{moyenneMatiere(matiere)}</div>
          <div className="b-cell b-cell--num">{matiere.coef}</div>
          <div className="b-cell b-cell--num">{noteCoefMatiere(matiere)}</div>
          <div className="b-cell">{matiere.appreciation}</div>
          <div className="b-cell">{matiere.enseignant}</div>
        </div>
      ))}

      <div className="bulletin-row bulletin-row--total">
        <div className="b-cell b-cell--span2">TOTAL</div>
        <div className="b-cell b-cell--num">{totalCoef}</div>
        <div className="b-cell b-cell--num">{totalNoteCoef}</div>
        <div className="b-cell b-cell--span2">
          MOY <strong>{moyenne} /20</strong>
        </div>
      </div>
    </>
  );
}

function DisciplineTable({ groupes }) {
  const { totalCoef, totalNoteCoef } = statsGenerales(groupes);

  return (
    <div className="bulletin-grid">
      <DisciplineHeaderRow />

      {groupes.map((groupe) => (
        <GroupeMatieres groupe={groupe} key={groupe.titre} />
      ))}

      <div className="bulletin-row bulletin-row--grand-total">
        <div className="b-cell b-cell--span2">DISCIPLINE - TOTAL GENERAL</div>
        <div className="b-cell b-cell--num">{totalCoef}</div>
        <div className="b-cell b-cell--num">{totalNoteCoef}</div>
        <div className="b-cell b-cell--span2"></div>
      </div>
    </div>
  );
}

function BulletinFooterStats({ conduite = {}, performanceClasse = {}, travailEleve = {} }) {
  return (
    <div className="bulletin-footer-grid">
      <div className="bf-cell bf-cell--head">Conduite &amp; Travail</div>
      <div className="bf-cell bf-cell--head">PERFORMANCE DE LA CLASSE</div>
      <div className="bf-cell bf-cell--head">TRAVAIL DE L'ELEVE</div>

      <div className="bf-cell">
        <span>Retard Just. (h)</span>
        <strong>{conduite.retardJust ?? "-"}</strong>
      </div>
      <div className="bf-cell">
        <span>Moy. Générale Classe</span>
        <strong>{performanceClasse.moyGenerale ?? "-"} /20</strong>
      </div>
      <div className="bf-cell">
        <span>Moyenne CC1</span>
        <strong>{travailEleve.moyenneCC1 ?? "-"}</strong>
      </div>

      <div className="bf-cell">
        <span>Retard Non Just. (h)</span>
        <strong>{conduite.retardNonJust ?? "-"}</strong>
      </div>
      <div className="bf-cell">
        <span>Moy. du Premier</span>
        <strong>{performanceClasse.moyennePremier ?? "-"} /20</strong>
      </div>
      <div className="bf-cell">
        <span>Moyenne CC2</span>
        <strong>{travailEleve.moyenneCC2 ?? "-"}</strong>
      </div>

      <div className="bf-cell">
        <span>Abs. Just. (h)</span>
        <strong>{conduite.absJust ?? "-"}</strong>
      </div>
      <div className="bf-cell">
        <span>Moy. du Dernier</span>
        <strong>{performanceClasse.moyenneDernier ?? "-"} /20</strong>
      </div>
      <div className="bf-cell">
        <span>Moyenne du Trimestre</span>
        <strong>{travailEleve.moyenneTrimestre ?? "-"}</strong>
      </div>

      <div className="bf-cell">
        <span>Abs. Non Just. (h)</span>
        <strong>{conduite.absNonJust ?? "-"}</strong>
      </div>
      <div className="bf-cell bf-cell--empty" />
      <div className="bf-cell">
        <span>Rang Trimestriel</span>
        <strong>{travailEleve.rangTrimestriel ?? "-"}</strong>
      </div>

      <div className="bf-cell">
        <span>Avertissement conduite</span>
        <strong>{conduite.avertissement ?? "-"}</strong>
      </div>
      <div className="bf-cell bf-cell--empty" />
      <div className="bf-cell">
        <span>Tableau d'honneur</span>
        <strong>{travailEleve.tableauHonneur ? "Oui" : "Non"}</strong>
      </div>

      <div className="bf-cell">
        <span>Blâme conduite</span>
        <strong>{conduite.blame ?? "-"}</strong>
      </div>
      <div className="bf-cell bf-cell--empty" />
      <div className="bf-cell bf-cell--empty" />

      <div className="bf-cell">
        <span>Exclusion (Jrs)</span>
        <strong>{conduite.exclusion ?? "-"}</strong>
      </div>
      <div className="bf-cell bf-cell--empty" />
      <div className="bf-cell bf-cell--empty" />
    </div>
  );
}

function BulletinSignatures({ appreciationGenerale, dateEdition }) {
  return (
    <div className="bulletin-signatures">
      <div className="bsig-col">
        <p className="bsig-label">VISA ET NOM(S) DU PARENT</p>
        <div className="bsig-box" />
      </div>

      <div className="bsig-col">
        <p className="bsig-label">APPRECIATION DU TRAVAIL ET OBSERVATIONS</p>
        <p className="bsig-appreciation">{appreciationGenerale}</p>

        <div className="bsig-footer-row">
          <span>Fait le</span>
          <strong>{dateEdition}</strong>
        </div>
        <p className="bsig-principal">Le Principal</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Composant principal
// ---------------------------------------------------------------------------

export default function BulletinComponent({ bulletin }) {
  if (!bulletin) return null;

  const {
    etablissement,
    trimestre,
    anneeScolaire,
    eleve,
    groupes = [],
    conduite,
    performanceClasse,
    travailEleve,
    appreciationGenerale,
    dateEdition,
  } = bulletin;

  return (
    <div className="bulletin-page">
      <BulletinHeader
        etablissement={etablissement}
        trimestre={trimestre}
        anneeScolaire={anneeScolaire}
      />

      <BulletinStudentInfo eleve={eleve} />

      <DisciplineTable groupes={groupes} />

      <BulletinFooterStats
        conduite={conduite}
        performanceClasse={performanceClasse}
        travailEleve={travailEleve}
      />

      <BulletinSignatures
        appreciationGenerale={appreciationGenerale}
        dateEdition={dateEdition}
      />

      <p className="bulletin-mention-legale">
        N.B. : Il n'est délivré qu'un seul exemplaire de ce bulletin. Cependant,
        l'élève pourra se faire établir une copie certifiée conforme.
      </p>
    </div>
  );
}