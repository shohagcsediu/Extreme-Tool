import { useRef, useState } from "react";
import pdfjsLib from "../pdfWorker";

export default function PdfToText({ onBack }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const extractText = async () => {
    if (!file) {
      setError("Choose a PDF first.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");
    setText("");
    try {
      const pdf = await pdfjsLib.getDocument(await file.arrayBuffer()).promise;
      const pages = [];

      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item) =>
            typeof item.str === "string" ? `${item.str}${item.hasEOL ? "\n" : " "}` : "",
          )
          .join("")
          .trim();
        pages.push(`Page ${pageNumber}\n${pageText}`);
      }

      const extractedText = pages.join("\n\n");
      setText(extractedText);
      if (!extractedText.replace(/Page \d+/g, "").trim()) {
        setNotice("No selectable text was found. This PDF may contain scanned pages.");
      }
    } catch (conversionError) {
      console.error("PDF text extraction failed:", conversionError);
      setError("We couldn’t read that PDF. Please try another file.");
    } finally {
      setBusy(false);
    }
  };

  const downloadText = () => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${file.name.replace(/\.pdf$/i, "") || "document"}.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section className="converter-shell">
      <div className="converter-heading">
        <span className="converter-icon orange">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 5h14M12 5v14M8 19h8" />
            <path d="M7.5 9.5h9" />
          </svg>
        </span>
        <span className="section-kicker">PDF TOOL</span>
        <h1>PDF to Text</h1>
        <p>Extract selectable text from a PDF and save it as a text file.</p>
      </div>

      <div className="image-tool-panel">
        <input
          ref={inputRef}
          className="visually-hidden"
          type="file"
          accept="application/pdf,.pdf"
          onChange={(event) => {
            const selectedFile = event.target.files[0];
            if (selectedFile && selectedFile.type !== "application/pdf") {
              setError("Choose a PDF file to continue.");
              setFile(null);
            } else if (selectedFile) {
              setError("");
              setNotice("");
              setText("");
              setFile(selectedFile);
            }
            event.target.value = "";
          }}
        />
        <button
          className={`drop-zone compact-drop-zone${file ? " has-files" : ""}`}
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
            {file ? file.name : "Choose a PDF file"}
          </span>
          <span className="upload-description">
            {file ? "Click to choose a different PDF" : "Select a PDF from your device"}
          </span>
        </button>
        <p className="tool-tip">
          Text extraction works with selectable text; scanned pages may need OCR.
        </p>
        <button
          className="primary-button action-button"
          type="button"
          onClick={extractText}
          disabled={busy}
        >
          {busy ? "Extracting…" : "Extract text"}
        </button>
      </div>

      {error && <p className="status-message error-message" role="alert">{error}</p>}
      {notice && <p className="status-message success-message" role="status">{notice}</p>}

      {text && (
        <section className="text-results" aria-live="polite">
          <div className="results-heading">
            <div>
              <span className="section-kicker">READY TO DOWNLOAD</span>
              <h2>Text extracted</h2>
            </div>
            <button className="download-button" onClick={downloadText}>
              Download TXT <span aria-hidden="true">↓</span>
            </button>
          </div>
          <pre className="text-preview">{text}</pre>
        </section>
      )}
      <button className="mobile-back-link" onClick={onBack}>← Back to all tools</button>
    </section>
  );
}
