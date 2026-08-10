import "./BulletinComponent.css";

import React from "react";
import 


function BulletinFooter({
  totalCoef,
  totalNote,
  overloadAverage,
 firstAverage,
 lastAverage,
 average,
  rank,
  poweredBy = "Powered by Truhoster SARL",
}) {
  const conduiteLabels = [
    "Retard. Just (h)",
    "Retard. Non Just (h)",
    "Abs. Just (h)",
    "Abs. Non Just(h)",
    "Avertissement conduite",
    "Blâme conduite",
    "Exclusion (Jrs)",
  ];

  const gridStyle = {
    width: "210mm",
    boxSizing: "border-box",
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "1.6fr 0.5fr 0.5fr 0.5fr 0.7fr 1.3fr 0.9fr 1.3fr 1fr",
    gridAutoRows: "minmax(28px, auto)",
    fontFamily: "Arial, sans-serif",
    fontSize: "10px",
    borderTop: "1px solid #000",
    borderLeft: "1px solid #000",
    background: "#fff",
  };

  const cellBase = {
    borderRight: "1px solid #000",
    borderBottom: "1px solid #000",
    padding: "4px 6px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
  };

  const cell = (col, row, extra = {}) => ({
    style: { ...cellBase, gridColumn: col, gridRow: row, ...extra },
  });

  return (
    <div style={gridStyle}>
      {/* Ligne 1 : DISCIPLINE / TOTAL */}
      <div {...cell("1 / 6", "1", { justifyContent: "flex-start", fontWeight: "bold", fontSize: "14px" })}>
        DISCIPLINE
      </div>
      <div {...cell("6", "1", { fontWeight: "bold" })}>TOTAL</div>
      <div {...cell("7", "1", { fontWeight: "bold" })}>{totalCoef}</div>
      <div {...cell("8 / 10", "1", { fontWeight: "bold" })}>{totalNote}</div>

      {/* Ligne 2 : en-têtes */}
      <div {...cell("1", "2", { justifyContent: "flex-start", whiteSpace: "nowrap" })}>
        Conduite Travail
      </div>
      <div {...cell("2", "2", { minHeight: 28 })} />
      <div {...cell("3", "2", { minHeight: 28 })} />
      <div {...cell("4", "2", { minHeight: 28 })} />
      <div {...cell("5", "2", { fontStyle: "italic" })}>Annuel</div>
      <div {...cell("6 / 8", "2", { fontWeight: "bold" })}>PERFORMANCE DE LA CLASSE</div>
      <div {...cell("8 / 10", "2", { fontWeight: "bold" })}>TRAVAIL DE L'ELEVE</div>

      {/* Lignes 3 à 9 : conduite */}
      {conduiteLabels.map((label, i) => {
        const row = i + 3;
        return (
          <React.Fragment key={label}>
            <div {...cell("1", row, { justifyContent: "flex-start", whiteSpace: "nowrap" })}>
              {label}
            </div>
            <div {...cell("2", row, { minHeight: 28 })} />
            <div {...cell("3", row, { minHeight: 28 })} />
            <div {...cell("4", row, { minHeight: 28 })} />
            <div {...cell("5", row, { minHeight: 28 })} />
          </React.Fragment>
        );
      })}

      {/* Performance de la classe : rows 3-5, puis case vide fusionnée rows 6-9 */}
      <div {...cell("6", "3", { justifyContent: "flex-start" })}>Moy Géné. Classe</div>
      <div {...cell("7", "3", { fontWeight: "bold" })}>{overloadAverage} /20</div>

      <div {...cell("6", "4", { justifyContent: "flex-start" })}>Moy.  Du Premier.</div>
      <div {...cell("7", "4", { fontWeight: "bold" })}>{firstAverage} /20</div>

      <div {...cell("6", "5", { justifyContent: "flex-start" })}>Moy. du Dernier</div>
      <div {...cell("7", "5", { fontWeight: "bold" })}>{lastAverage} /20</div>

      <div {...cell("6 / 8", "6 / 10", { border: "none" })} />

      {/* Travail de l'élève */}
      <div {...cell("8", "3 / 6")}>Moyenne CC1</div>
      <div {...cell("9", "3 / 6", { fontWeight: "bold" })}>{average}</div>

      <div {...cell("8", "6", {borderLeft: "1px solid #000"})}>Moyenne CC2</div>
      <div {...cell("9", "6", { fontWeight: "bold",  })}>{average}</div>

      <div {...cell("8", "7", {borderLeft: "1px solid #000"})}>Moyenne 1er Trimestre</div>
      <div {...cell("9", "7", { fontWeight: "bold" })}>{average}</div>

      <div {...cell("8", "8", {borderLeft: "1px solid #000"})}>Rang trimestriel</div>
      <div {...cell("9", "8", { fontWeight: "bold", fontSize: "10px" })}>{rank}</div>

      <div {...cell("8", "9", {borderLeft: "1px solid #000", borderBottom:"none"})}>Tableau d'honneur</div>
      <div {...cell("9", "9", { fontWeight: "bold", borderBottom:"none" })}>{rank >= 12 ? "OUI": "NON"}</div>

      {/* Visa parent / Appréciation */}
      <div {...cell("1 / 6", "10", { fontWeight: "bold" })}>VISA ET NOM(S) DU PARENT</div>
      <div {...cell("6 / 10", "10", { fontWeight: "bold", borderTop: "1px solid #000" })}>APPRECIATION DU TRAVAIL ET OBSERVATIONS</div>

      <div {...cell("1 / 6", "11", { minHeight: 45 })} />
      <div {...cell("6 / 10", "11", { fontWeight: "bold", fontSize: "13px" })}>{"EN DEBUT D'ACQUISITION"}</div>

      {/* N.B. / Fait le / Le Principal */}
      <div
        {...cell("1 / 6", "12 / 14", {
          fontSize: "10px",
          textAlign: "left",
          justifyContent: "flex-start",
          alignItems: "flex-start",
        })}
      >
        N.B.: Il n'est délivré qu'un seul exemplaire de ce bulletin. Cependant, l'élève
        pourra se faire établir une copie certifiée conforme.
      </div>
      <div {...cell("6", "12", { fontWeight: "bold", borderRight:"none" })}>Fait le</div>
      <div {...cell("7 / 10", "12")}>{new Date().toLocaleDateString()}</div>
      <div {...cell("6 / 10", "13", { fontWeight: "bold", borderBottom:"none"  })}>Le Principal</div>

      {/* Footer */}
      <div {...cell("1 / 6", "14", { fontSize: "9px", color: "#555", justifyContent: "flex-start" })}>
        {poweredBy}
      </div>
      <div {...cell("6 / 10", "14")} />
    </div>
  );
}


function DisciplineTable( {evaluation, totalCoef, totalNote, average, noteLines }) {
  return (
    <div className="body">
      <div className="discipline">
        <table className="notes-table">
          <thead>
            <tr>
              <th className="col-disc">DISCIPLINES</th>
              <th>
                {evaluation}
                <br />
                <span>50%</span>
              </th>
              <th>
                {evaluation}
                <br />
                <span>50%</span>
              </th>
              <th>
                MOY.
                <br />
                <span>/20</span>
              </th>
              <th>COEF.</th>
              <th>NOTE X COEF.</th>
              <th>
                APPRECIATION DES
                <br />
                COMPETENCES
              </th>
              <th>ENSEIGNANT</th>
            </tr>
          </thead>
          <tbody>
         

                {noteLines.map((line, index) => (
                  <tr key={index}>
                    <td className="col-disc">{line.subject}</td>
                    <td>{line.note1}</td>
                    <td>{line.note2}</td>
                    <td>{line.moyenne}</td>
                    <td>{line.coefficient}</td>
                    <td>{line.notecoefficie}</td>
                    <td style={{ whiteSpace: "pre-line" }}>
                      {line.appreciation}
                    </td>
                    <td>{line.teacher}</td>
                  </tr>
                ))}

                <tr className="total-row">
                  <td colSpan={4} className="total-label">
                    TOTAL
                  </td>
                  <td>{totalCoef}</td>
                  <td>{totalNote}</td>
                  <td colSpan={2} className="moy-cell">
                    MOY&nbsp;&nbsp;&nbsp;{average}&nbsp;&nbsp;/20
                  </td>
                </tr>
              
           
          </tbody>
        </table>
      </div>
    </div>
  );
}


export default function BulletinComponent({bulletinDTO}) {

  return (
    <div className="bulletin">
      <div className="header">
        <div className="top">
          <div className="first">
            <p>
              <strong>REPUBLIQUE DU CAMEROUN</strong>
            </p>
            <p>Paix - Travail - Patrie</p>
            <p>
              <strong>MINISTERE DES ENSEIGNEMENTS SECONDAIRES</strong>
            </p>
            <p>
              <strong>MD BILINGUAL COLLEGE</strong>
            </p>
            <p>B.P. : 4808 Yaoundé 5 Tél : 677 25 15 68/691 72 24 98</p>
            <p>E-mail md_bilingualcollege@yahoo.com</p>
            <p>Quartier Eleveur Carrefour Balla</p>
          </div>

          <div className="second">
            <img
              src="/logo.png"
              alt="MD Bilingual College Logo"
              className="logo"
            />
          </div>

          <div className="third">
            <p>
              <strong>REPUBLIC OF CAMEROON</strong>
            </p>
            <p>Peace - Work - Fatherland</p>
            <p>
              <strong>MINISTRY OF SECONDARY EDUCATION</strong>
            </p>
            <p>
              <strong>MD BILINGUAL COLLEGE</strong>
            </p>
            <p>P.O. Box : 4808 Yaoundé 5 Phone : 677 25 15 68/691 72 24 98</p>
            <p>E-mail md_bilingualcollege@yahoo.com</p>
            <p>Quartier Eleveur Carrefour Balla</p>
          </div>
        </div>

        <div className="title-block">
          <h2>BULLETIN DE NOTES</h2>
          <h3>TRIMESTRE N° I</h3>
          <p style={{ fontSize: "9px" }}>
            ANNEE SCOLAIRE : <strong>{bulletinDTO.academicYear}</strong>
          </p>
        </div>

        <div className="student-info">
          <div className="info-left">
            <p>
              <strong>Noms et Prénoms :</strong>{bulletinDTO.lastname}   {bulletinDTO.firstname}
            </p>
            <p>
              <strong>Date et lieu de naissance :</strong>
            </p>
            <p>
              <strong>Effectif :</strong> {bulletinDTO.headcount}
            </p>
            <p>
              <strong>Classe :</strong> {bulletinDTO.classroom}&nbsp;&nbsp;{" "}
            </p>
          </div>

          <div className="info-right">
            <p>
              <strong>Adresse :</strong>
            </p>
            <p>
              <strong>Matricule :</strong> {bulletinDTO.matricule}
            </p>
            <p>
              <strong>Redoublant :</strong> &nbsp;&nbsp;&nbsp; Non
            </p>
          </div>

          <div className="photo-box">Photo 4x4</div>
        </div>
      </div>

      <div className="body">
        <div className="discipline"></div>
        <DisciplineTable 
          evaluation ={bulletinDTO.evaluation}
          totalCoef = {bulletinDTO.totalCoef} 
          totalNote = {bulletinDTO.totalNote} 
          average = {bulletinDTO.average}
          noteLines = {bulletinDTO.noteLines}
        />
        <BulletinFooter
          average={bulletinDTO.average}
          firstAverage={bulletinDTO.firstAverage}
          lastAverage={bulletinDTO.lastAverage}
          overloadAverage={bulletinDTO.overloadAverage.toFixed(2)}
          rank={bulletinDTO.rank}
          totalCoef={bulletinDTO.totalCoef}
          totalNote={bulletinDTO.totalNote}
          poweredBy="Truhoster"
          key={bulletinDTO.rank}
        />
      </div>
    </div>
  );
}

