import "./BulletinComponent.css";
import React, { useMemo, useRef, useState } from "react";
import logo from "../assets/logo.png";

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

// Libellés des évaluations et du titre, selon le trimestre.
const TRIMESTER_CONFIG = {
  1: { title: "TRIMESTRE N° I", cc1Label: "CC1", cc2Label: "CC2" },
  2: { title: "TRIMESTRE N° II", cc1Label: "CC3", cc2Label: "CC4" },
  3: { title: "TRIMESTRE N° III", cc1Label: "CC5", cc2Label: "CC6" },
};

// Rang maximum donnant droit au tableau d'honneur (1 = meilleur élève).
const HONOR_ROLL_MAX_AVERAGE = 12;

const CONDUITE_LABELS = [
  "Retard. Just (h)",
  "Retard. Non Just (h)",
  "Abs. Just (h)",
  "Abs. Non Just(h)",
  "Avertissement conduite",
  "Blâme conduite",
  "Exclusion (Jrs)",
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// Extrait le numéro du trimestre, que "trimester" soit "1", "T1" ou 1.
function normalizeTrimester(trimester) {
  const match = String(trimester).match(/\d/);
  const num = match ? Number(match[0]) : 1;
  return TRIMESTER_CONFIG[num] ? num : 1;
}

// Appréciation d'une note sur 20, calculée côté front.
function getAppreciation(note) {
  if (note == null) return "";
  if (note < 10) return "Non acquis";
  if (note <= 13) return "En cours d'acquisition";
  if (note <= 17) return "Acquis";
  return "Excellent";
}

function BulletinActions({ onPrint, onDownload, isDownloading }) {
  return (
    <div className="bulletin-actions no-print">
      <button type="button" className="btn btn--print" onClick={onPrint}>
        Imprimer
      </button>
      <button
        type="button"
        className="btn btn--download"
        onClick={onDownload}
        disabled={isDownloading}
      >
        {isDownloading ? "Génération..." : "Télécharger PDF"}
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sous-composants
// ---------------------------------------------------------------------------

function BulletinHeader({ reportCard }) {
  return (
    <div className="header">
      <div className="top">
        <div className="first">
          <p><strong>REPUBLIQUE DU CAMEROUN</strong></p>
          <p>Paix - Travail - Patrie</p>
          <p><strong>MINISTERE DES ENSEIGNEMENTS SECONDAIRES</strong></p>
          <p><strong>MD BILINGUAL COLLEGE</strong></p>
          <p>B.P. : 4808 Yaoundé 5 Tél : 677 25 15 68/691 72 24 98</p>
          <p>E-mail md_bilingualcollege@yahoo.com</p>
          <p>Quartier Eleveur Carrefour Balla</p>
        </div>

        <div className="second">
          <img src={logo} alt="MD Bilingual College Logo" className="logo" />
        </div>

        <div className="third">
          <p><strong>REPUBLIC OF CAMEROON</strong></p>
          <p>Peace - Work - Fatherland</p>
          <p><strong>MINISTRY OF SECONDARY EDUCATION</strong></p>
          <p><strong>MD BILINGUAL COLLEGE</strong></p>
          <p>P.O. Box : 4808 Yaoundé 5 Phone : 677 25 15 68/691 72 24 98</p>
          <p>E-mail md_bilingualcollege@yahoo.com</p>
          <p>Quartier Eleveur Carrefour Balla</p>
        </div>
      </div>

      <div className="title-block">
        <h2>BULLETIN DE NOTES</h2>
        <h3>{TRIMESTER_CONFIG[normalizeTrimester(reportCard.trimester)].title}</h3>
      </div>

      <div className="student-info">
        <div className="info-left">
          <p>Nom et Prénom : &nbsp;&nbsp; <strong>{reportCard.student}</strong></p>
          <p>Classe :&nbsp;&nbsp; <strong>{reportCard.classroom}</strong></p>
        </div>
      </div>
    </div>
  );
}

function DisciplineTable({ noteLines, cc1Label, cc2Label, totalCoef, totalNote, average }) {
  return (
    <div className="discipline">
      <table className="notes-table">
        <thead>
          <tr>
            <th className="col-disc">DISCIPLINES</th>
            <th>{cc1Label}<br /><span>50%</span></th>
            <th>{cc2Label}<br /><span>50%</span></th>
            <th>MOY.<br /><span>/20</span></th>
            <th>COEF.</th>
            <th>NOTE X COEF.</th>
            <th>APPRECIATION DES<br />COMPETENCES</th>
            <th>ENSEIGNANT</th>
          </tr>
        </thead>
        <tbody>
          {noteLines.map((line) => (
            <tr key={line.id}>
              <td className="col-disc">{line.subject}</td>
              <td>{line.note1}</td>
              <td>{line.note2}</td>
              <td>{line.average}</td>
              <td>{line.coefficient}</td>
              <td>{line.notecoefficie}</td>
              <td>{getAppreciation(line.average)}</td>
              <td>{line.teacher}</td>
            </tr>
          ))}

          <tr className="total-row">
            <td colSpan={4} className="total-label">TOTAL</td>
            <td>{totalCoef}</td>
            <td>{totalNote}</td>
            <td colSpan={2} className="moy-cell">MOY&nbsp;&nbsp;&nbsp;{fixIt2(average)}&nbsp;&nbsp;/20</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

// Petit helper pour éviter de répéter les classes des cellules de la grille.
function Cell({ col, row, children, className = "" }) {
  return (
    <div
      className={`cell ${className}`}
      style={{ gridColumn: col, gridRow: row }}
    >
      {children}
    </div>
  );
}

function fixIt2(number)
{
  return Number(number).toFixed(2)
}

function BulletinFooter({ reportCard, poweredBy = "Powered by Truhoster SARL" }) {
  const {
    average1,
    average2,
    average,
    firstaverage,
    lastaverage,
    overallaverage,
    ranking,
    appreciation,
  } = reportCard;

  const isHonorRoll = average != null && average >= HONOR_ROLL_MAX_AVERAGE;

  return (
    <div className="bulletin-footer">
      {/* Ligne 1 : DISCIPLINE / TOTAL */}
      <Cell col="1 / 6" row="1" className="cell--section-title cell--title">DISCIPLINE</Cell>

      {/* Ligne 2 : en-têtes */}
      <Cell col="1" row="2" className="cell--left cell--nowrap">Conduite Travail</Cell>
      <Cell col="2" row="2" className="cell--conduite-input" />
      <Cell col="3" row="2" className="cell--conduite-input" />
      <Cell col="4" row="2" className="cell--conduite-input" />
      <Cell col="5" row="2" className="cell--italic">Annuel</Cell>
      <Cell col="6 / 10" row="1" className="cell--section-title">PERFORMANCE</Cell>
      <Cell col="6 / 8" row="2" className="cell--section-title">DE LA CLASSE</Cell>
      <Cell col="8 / 10" row="2" className="cell--section-title">DE L'ELEVE</Cell>

      {/* Lignes 3 à 9 : conduite (saisie manuelle) */}
      {CONDUITE_LABELS.map((label, i) => {
        const row = i + 3;
        return (
          <React.Fragment key={label}>
            <Cell col="1" row={row} className="cell--left cell--nowrap">{label}</Cell>
            <Cell col="2" row={row} className="cell--conduite-input" />
            <Cell col="3" row={row} className="cell--conduite-input" />
            <Cell col="4" row={row} className="cell--conduite-input" />
            <Cell col="5" row={row} className="cell--conduite-input" />
          </React.Fragment>
        );
      })}

      {/* Performance de la classe */}
      <Cell col="6" row="3" className="cell--left">Moy Géné. Classe</Cell>
      <Cell col="7" row="3" className="cell--bold">{overallaverage?.toFixed(2)} /20</Cell>

      <Cell col="6" row="4" className="cell--left">Moy. du Premier</Cell>
      <Cell col="7" row="4" className="cell--bold">{firstaverage?.toFixed(2)} /20</Cell>

      <Cell col="6" row="5" className="cell--left">Moy. du Dernier</Cell>
      <Cell col="7" row="5" className="cell--bold">{lastaverage?.toFixed(2)} /20</Cell>

      <Cell col="6 / 8" row="6 / 10" className="cell--no-border" />

      {/* Travail de l'élève */}
      <Cell col="8" row="3 / 4">Moyenne&nbsp;&nbsp;{TRIMESTER_CONFIG[normalizeTrimester(reportCard.trimester)].cc1Label}</Cell>
      <Cell col="9" row="3 / 4" className="cell--bold">{fixIt2(average1)}</Cell>

      <Cell col="8" row="4">Moyenne&nbsp;&nbsp;{TRIMESTER_CONFIG[normalizeTrimester(reportCard.trimester)].cc2Label}</Cell>
      <Cell col="9" row="4" className="cell--bold">{fixIt2(average2)}</Cell>

      <Cell col="8" row="5">Moyenne du Trimestre</Cell>
      <Cell col="9" row="5" className="cell--bold">{fixIt2(average)}</Cell>

      <Cell col="8" row="6">Rang trimestriel</Cell>
      <Cell col="9" row="6" className="cell--bold">{ranking}</Cell>

      <Cell col="8" row="7" className="cell--no-border-bottom">Tableau d'honneur</Cell>
      <Cell col="9" row="7" className="cell--bold cell--no-border-bottom">{isHonorRoll ? "OUI" : "NON"}</Cell>

      {/* Visa parent / Appréciation */}
      <Cell col="1 / 6" row="10" className="cell--bold">VISA ET NOM(S) DU PARENT</Cell>
      <Cell col="6 / 10" row="10" className="cell--bold">APPRECIATION DU TRAVAIL ET OBSERVATIONS</Cell>

      <Cell col="1 / 6" row="11" className="cell--visa" />
      <Cell col="6 / 10" row="11" className="cell--appreciation">{appreciation}</Cell>

      {/* N.B. / Fait le / Le Principal */}
      <Cell col="1 / 6" row="12 / 14" className="cell--nb">
        N.B.: Il n'est délivré qu'un seul exemplaire de ce bulletin. Cependant, l'élève
        pourra se faire établir une copie certifiée conforme.
      </Cell>
      <Cell col="6 / 10" row="12" className="cell--bold cell--no-border">Fait le {new Date().toLocaleDateString()}</Cell>
      <Cell col="6 / 10" row="13" className="cell--bold cell--no-border-bottom">Le Principal</Cell>

      {/* Footer */}
      <Cell col="1 / 6" row="14" className="cell--footer-note">{poweredBy}</Cell>
      <Cell col="6 / 10" row="14" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Composant principal
// ---------------------------------------------------------------------------

export default function BulletinComponent({ reportCard }) {
  const trimesterNum = normalizeTrimester(reportCard.trimester);
  const { cc1Label, cc2Label } = TRIMESTER_CONFIG[trimesterNum];
  const bulletinRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const { totalCoef, totalNote } = useMemo(() => {
    return reportCard.noteLines.reduce(
      (acc, line) => ({
        totalCoef: acc.totalCoef + (line.coefficient || 0),
        totalNote: acc.totalNote + (line.notecoefficie || 0),
      }),
      { totalCoef: 0, totalNote: 0 }
    );
  }, [reportCard.noteLines]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async () => {
    if (!bulletinRef.current) return;
    setIsDownloading(true);
    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);

      const canvas = await html2canvas(bulletinRef.current, {
        scale: 2, // meilleure résolution
        useCORS: true,
      });
      const imgData = canvas.toDataURL("image/png");

      // Format A4 portrait en mm
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      // On adapte la hauteur de l'image au ratio de la page A4
      const imgHeight = (canvas.height * pageWidth) / canvas.width;

      if (imgHeight <= pageHeight) {
        pdf.addImage(imgData, "PNG", 0, 0, pageWidth, imgHeight);
      } else {
        // Contenu plus long qu'une page : on découpe sur plusieurs pages
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, "PNG", 0, position, pageWidth, imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft > 0) {
          position = heightLeft - imgHeight;
          pdf.addPage();
          pdf.addImage(imgData, "PNG", 0, position, pageWidth, imgHeight);
          heightLeft -= pageHeight;
        }
      }

      const fileName = `bulletin_${reportCard.student ?? "eleve"}_T${trimesterNum}.pdf`.replace(/\s+/g, "_");
      pdf.save(fileName);
    } catch (error) {
      console.error("Erreur lors de la génération du PDF :", error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="bulletin-wrapper">
      <BulletinActions
        onPrint={handlePrint}
        onDownload={handleDownload}
        isDownloading={isDownloading}
      />

      <div className="bulletin" ref={bulletinRef}>
        <BulletinHeader reportCard={reportCard} />

        <div className="body">
          <DisciplineTable
            noteLines={reportCard.noteLines}
            cc1Label={cc1Label}
            cc2Label={cc2Label}
            totalCoef={totalCoef}
            totalNote={totalNote}
            average={reportCard.average}
          />
          <BulletinFooter reportCard={reportCard} poweredBy="Truhoster" />
        </div>
      </div>
    </div>
  );
}