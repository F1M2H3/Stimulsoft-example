import { useEffect, useState } from "react";
import { Stimulsoft as Report } from "stimulsoft-reports-js/Scripts/stimulsoft.viewer";
import { setReportVariables } from "./utils";

export default function ReportPage() {
  const [report, setReport] = useState<any>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    const report = new Report.Report.StiReport();
    report.loadFile("reports/rpt_activity_rounds.mrt");

    setReportVariables(report, {
      RoundDataId: 1926,
      Timezone: "America/Bogota",
      UserId: 0,
      URL: "https://reports-dev.mobohubb.com",
    });
    setReport(report);

    const options = new Report.Viewer.StiViewerOptions();
    options.appearance.theme = Report.Viewer.StiViewerTheme.Office2007Silver;
    options.appearance.scrollbarsMode = true;
    options.toolbar.zoom = 100;
    options.height = "100vh";

    const viewer = new Report.Viewer.StiViewer(options, "StiViewer", false);
    viewer.options.toolbar.showOpenButton = false;
    viewer.report = report;

    viewer.renderHtml("viewerContent");
  }, []);

  const exportPdf = async () => {
    if (!report || exporting) return;

    setExporting(true);
    setExportError(null);

    try {
      await report.renderAsync2();
      const pdfData = await report.exportDocumentAsync2(Report.Report.StiExportFormat.Pdf);
      Report.System.StiObject.saveAs(pdfData, "rpt_activity_rounds.pdf", "application/pdf");
    } catch (error) {
      setExportError(error instanceof Error ? error.message : "PDF export failed");
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <div style={{ padding: 12 }}>
        <button type="button" onClick={exportPdf} disabled={!report || exporting}>
          {exporting ? "Exporting PDF…" : "Export PDF"}
        </button>
        {exportError && <p role="alert">{exportError}</p>}
      </div>
      <div
        id="viewerContent"
        style={{
          width: "100%",
          height: "100vh",
        }}
      ></div>
    </>
  );
}
