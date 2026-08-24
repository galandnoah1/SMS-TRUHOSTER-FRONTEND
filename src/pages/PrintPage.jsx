import "./StudentPage.css";
import "./PrintPage.css";
import { printHistoryApi, reportCardApi } from "../api/client";
import { useParams } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import BulletinComponent from "../components/BulletinComponent";
import Modal from "../components/Modal";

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

function PrintPage() {
  const { id } = useParams();
  const bulletinRef = useRef(null);

  const [reportCard, setReportCard] = useState(null);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [info, setInfo] = useState("");
  const [confirmModal, setConfirmModal] = useState(false);




  const onCloseConfirm = () => {
    setConfirmModal(false);

  };

  const fetchReportCard = async (id) => {
    setLoading(true);
    setErrors([]);
    try {
      const response = await reportCardApi.getReportCard(id);

      if (response.status >= 200 && response.status <= 300) {
        setReportCard(response.data);
      } else {
        setErrors([response.error.data.error]);
      }
    } catch (error) {
      console.log(error.response?.data?.error);
      setErrors([error.response?.data?.error]);
    } finally {
      setLoading(false);
    }
  };

  const printHistory = async (reportCardId) => {
    try {
      const response = await printHistoryApi.printReportCard(reportCardId);
      const data = response.data;

      if (response.status == 200) {
        setInfo(
          `Impression du bulletin de ${data.student} en classe de ${data.classroom} - Trimestre ${data.trimester[1]} effectuée avec succes `,
        );
        
      } else {
        setErrors[response.error.data.error];
        setInfo(`Erreur lors de lenregistrement de l'historique`);
      }
    } catch (error) {
      setErrors([error.response.data.error]);
      console.log(error.response.data.error);
    }
  };

  const downloadedHistory = async (reportCardId) => {
    try {
      const response = await printHistoryApi.downloadReportCard(reportCardId);
      const data = response.data;

      if (response.status == 200) {
        setInfo(
          `Telechargement du bulletin de ${data.student} en classe de ${data.classroom} - Trimestre ${data.trimester[1]} effectué avec succes `,
        );
       
      } else {
        setErrors[response.error.data.error];
        setInfo(`Erreur lors de l'enregistrement de l'historique`);
      }
    } catch (error) {
      setErrors([error.response.data.error]);
      console.log(error.response.data.error);
    }
  };
  const handlePrint = () => {
    window.print();
    printHistory(id);
    setConfirmModal(true)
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
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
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

      const fileName =
        `bulletin_${reportCard.student ?? "eleve"}_${reportCard.classroom}_Trimestre-${reportCard.trimester[1]}.pdf`.replace(
          /\s+/g,
          "_",
        );
      pdf.save(fileName);
      downloadedHistory(id);
      setConfirmModal(true)
    } catch (error) {
      console.error("Erreur lors de la génération du PDF :", error);
    } finally {
      setIsDownloading(false);
    }
  };

  useEffect(() => {
    fetchReportCard(id);
  }, []);

  return (
    <>
      <div className="print-page">
        <BulletinActions
          isDownloading={isDownloading}
          onDownload={handleDownload}
          onPrint={handlePrint}
        />

        {loading ? (
          "Chargement..."
        ) : (
          <BulletinComponent reportCard={reportCard} ref={bulletinRef} />
        )}

        {errors.length > 0 && <div>{errors}</div>}

        <Modal
          title="Action enregistrée"
          open={confirmModal}
          onClose={onCloseConfirm}
          footer={
            <>
              <button className="btn secondary" onClick={onCloseConfirm}>
                OK
              </button>
          </>
          }
        >
          <p style={{ margin: "20px 0" }}>
            {info}
          </p>
        </Modal>
      </div>
    </>
  );
}

export default PrintPage;
