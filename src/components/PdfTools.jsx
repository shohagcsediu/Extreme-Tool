import { useRef, useState } from "react";
import { degrees, PDFDocument } from "pdf-lib";

const toolDetails = {
  "pdf-merge": {
    title: "Merge PDF",
    description: "Combine PDF files into one document in the order you choose.",
    action: "Merge PDFs",
    tip: "Use the arrows to arrange your files before merging.",
    multiple: true,
  },
  "pdf-split": {
    title: "Split PDF",
    description: "Save selected page ranges as separate PDF files.",
    action: "Split PDF",
    tip: "Enter page ranges such as 1-3, 5, 8-10. Each range becomes a separate PDF.",
    multiple: false,
  },
  "pdf-rotate": {
    title: "Rotate PDF",
    description: "Rotate every page of your PDF by the same angle.",
    action: "Rotate pages",
    tip: "All pages are rotated by the selected amount.",
    multiple: false,
  },
};

function parsePageRanges(value, pageCount) {
  const parts = value.split(",").map((part) => part.trim());
  if (!parts.length || parts.some((part) => !part)) {
    throw new Error("Enter page ranges such as 1-3, 5, 8-10.");
  }

  return parts.map((part) => {
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
    if (!match) {
      throw new Error("Use page numbers and ranges such as 1-3, 5, 8-10.");
    }

    const start = Number(match[1]);
    const end = Number(match[2] || match[1]);
    if (start < 1 || end < start || end > pageCount) {
      throw new Error(`Page ranges must be between 1 and ${pageCount}.`);
    }
    return { start, end };
  });
}

function downloadOutput(output) {
  const url = URL.createObjectURL(output.blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = output.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getBaseName(file) {
  return file.name.replace(/\.pdf$/i, "") || "document";
}

export default function PdfTools({ toolId, onBack }) {
  const inputRef = useRef(null);
  const detail = toolDetails[toolId];
  const [files, setFiles] = useState([]);
  const [pageRanges, setPageRanges] = useState("1-1");
  const [rotation, setRotation] = useState("90");
  const [outputs, setOutputs] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = (selectedFiles) => {
    const pdfFiles = Array.from(selectedFiles).filter(
      (file) => file.type === "application/pdf",
    );
    if (pdfFiles.length === 0) {
      setError("Choose a PDF file to continue.");
      setFiles([]);
      setOutputs([]);
      return;
    }
    setError("");
    setOutputs([]);
    setFiles(detail.multiple ? pdfFiles : pdfFiles.slice(0, 1));
  };

  const moveFile = (index, offset) => {
    const targetIndex = index + offset;
    if (targetIndex < 0 || targetIndex >= files.length) return;
    const reordered = [...files];
    [reordered[index], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[index],
    ];
    setFiles(reordered);
  };

  const runTool = async () => {
    if (files.length === 0) {
      setError("Choose a PDF file first.");
      return;
    }
    if (toolId === "pdf-merge" && files.length < 2) {
      setError("Choose at least two PDF files to merge.");
      return;
    }

    setBusy(true);
    setError("");
    setOutputs([]);
    try {
      if (toolId === "pdf-merge") {
        const mergedPdf = await PDFDocument.create();
        for (const file of files) {
          const sourcePdf = await PDFDocument.load(await file.arrayBuffer());
          const pages = await mergedPdf.copyPages(
            sourcePdf,
            sourcePdf.getPageIndices(),
          );
          pages.forEach((page) => mergedPdf.addPage(page));
        }
        const bytes = await mergedPdf.save();
        setOutputs([
          {
            name: "merged.pdf",
            blob: new Blob([bytes], { type: "application/pdf" }),
          },
        ]);
      } else if (toolId === "pdf-split") {
        const sourcePdf = await PDFDocument.load(await files[0].arrayBuffer());
        const ranges = parsePageRanges(pageRanges, sourcePdf.getPageCount());
        const splitFiles = [];
        for (const [index, range] of ranges.entries()) {
          const outputPdf = await PDFDocument.create();
          const pageIndexes = Array.from(
            { length: range.end - range.start + 1 },
            (_, pageIndex) => range.start - 1 + pageIndex,
          );
          const pages = await outputPdf.copyPages(sourcePdf, pageIndexes);
          pages.forEach((page) => outputPdf.addPage(page));
          const bytes = await outputPdf.save();
          splitFiles.push({
            name: `${getBaseName(files[0])}-part-${index + 1}.pdf`,
            blob: new Blob([bytes], { type: "application/pdf" }),
          });
        }
        setOutputs(splitFiles);
      } else {
        const pdf = await PDFDocument.load(await files[0].arrayBuffer());
        const rotationDegrees = Number(rotation);
        for (const page of pdf.getPages()) {
          const currentAngle = page.getRotation().angle;
          page.setRotation(degrees((currentAngle + rotationDegrees) % 360));
        }
        const bytes = await pdf.save();
        setOutputs([
          {
            name: `${getBaseName(files[0])}-rotated.pdf`,
            blob: new Blob([bytes], { type: "application/pdf" }),
          },
        ]);
      }
    } catch (toolError) {
      console.error(`PDF ${toolId} failed:`, toolError);
      const isRangeError =
        toolError instanceof Error &&
        /^(?:Page ranges|Use page numbers|Enter page ranges)/.test(
          toolError.message,
        );
      setError(
        isRangeError
          ? toolError.message
          : "We couldn’t process that PDF. Check that it is a valid, unprotected PDF and try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="converter-shell">
      <div className="converter-heading">
        <span className="converter-icon violet">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M13 2.75H6.5A2.5 2.5 0 0 0 4 5.25v13.5a2.5 2.5 0 0 0 2.5 2.5h11a2.5 2.5 0 0 0 2.5-2.5V9.75Z" />
            <path d="M13 2.75v7h7M8 14h8M8 17.5h8" />
          </svg>
        </span>
        <span className="section-kicker">PDF TOOL</span>
        <h1>{detail.title}</h1>
        <p>{detail.description}</p>
      </div>

      <div className="image-tool-panel">
        <input
          ref={inputRef}
          className="visually-hidden"
          type="file"
          accept="application/pdf,.pdf"
          multiple={detail.multiple}
          onChange={(event) => {
            handleFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <button
          className={`drop-zone compact-drop-zone${files.length ? " has-files" : ""}`}
          type="button"
          onClick={() => inputRef.current?.click()}
        >
          <span className="upload-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" />
              <path d="M5 14.5v4A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-4" />
            </svg>
          </span>
          <span className="upload-title">
            {files.length
              ? `${files.length} PDF${files.length === 1 ? "" : "s"} selected`
              : detail.multiple
                ? "Choose PDF files"
                : "Choose a PDF file"}
          </span>
          <span className="upload-description">
            {files.length
              ? "Click to choose different files"
              : "Select PDF files from your device"}
          </span>
        </button>

        {files.length > 0 && (
          <ul className="pdf-file-list">
            {files.map((file, index) => (
              <li key={`${file.name}-${file.size}-${index}`}>
                <span className="pdf-file-name">{file.name}</span>
                {toolId === "pdf-merge" && (
                  <span className="pdf-file-actions">
                    <button
                      type="button"
                      className="reorder-button"
                      onClick={() => moveFile(index, -1)}
                      disabled={index === 0}
                      aria-label={`Move ${file.name} up`}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="reorder-button"
                      onClick={() => moveFile(index, 1)}
                      disabled={index === files.length - 1}
                      aria-label={`Move ${file.name} down`}
                    >
                      ↓
                    </button>
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}

        {toolId === "pdf-split" && (
          <label className="format-select">
            <span>Page ranges</span>
            <input
              className="range-input"
              type="text"
              value={pageRanges}
              onChange={(event) => setPageRanges(event.target.value)}
              placeholder="Example: 1-3, 5, 8-10"
            />
          </label>
        )}
        {toolId === "pdf-rotate" && (
          <label className="format-select">
            <span>Rotate by</span>
            <select
              value={rotation}
              onChange={(event) => setRotation(event.target.value)}
            >
              <option value="90">90° clockwise</option>
              <option value="180">180°</option>
              <option value="270">90° counterclockwise</option>
            </select>
          </label>
        )}

        <p className="tool-tip">{detail.tip}</p>
        <button
          className="primary-button action-button"
          type="button"
          onClick={runTool}
          disabled={busy}
        >
          {busy ? "Working…" : detail.action}
        </button>
      </div>

      {error && <p className="status-message error-message" role="alert">{error}</p>}
      {outputs.length > 0 && (
        <section className="text-results" aria-live="polite">
          <div className="results-heading">
            <div>
              <span className="section-kicker">READY TO DOWNLOAD</span>
              <h2>{outputs.length} PDF{outputs.length === 1 ? "" : "s"} ready</h2>
            </div>
          </div>
          <ul className="pdf-output-list">
            {outputs.map((output) => (
              <li key={output.name}>
                <span>{output.name}</span>
                <button
                  type="button"
                  className="download-button"
                  onClick={() => downloadOutput(output)}
                >
                  Download <span aria-hidden="true">↓</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <button className="mobile-back-link" onClick={onBack}>← Back to all tools</button>
    </section>
  );
}
