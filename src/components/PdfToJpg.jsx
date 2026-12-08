import { useRef, useState } from "react";
import pdfjsLib from "../pdfWorker";

export default function PdfToJpg({ onBack, format = "jpg" }) {
  const inputRef = useRef(null);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file) => {
    if (!file) return;
    if (file.type !== "application/pdf") {
      setError("That file doesn’t look like a PDF. Choose a PDF to continue.");
      return;
    }

    setImages([]);
    setError("");
    setLoading(true);

    try {
      const pdf = await pdfjsLib.getDocument(await file.arrayBuffer()).promise;
      const result = [];

      for (let i = 1; i <= pdf.numPages; i += 1) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("Could not create an image canvas.");
        }

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvas, canvasContext: context, viewport }).promise;
        result.push(
          format === "png"
            ? canvas.toDataURL("image/png")
            : canvas.toDataURL("image/jpeg", 0.92),
        );
      }

      setImages(result);
    } catch (conversionError) {
      console.error(`PDF to ${format.toUpperCase()} conversion failed:`, conversionError);
      setError(`We couldn’t convert that PDF to ${format.toUpperCase()}. Please try another file.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="converter-shell">
      <div className="converter-heading">
        <span className="converter-icon violet">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
            <circle cx="9" cy="10" r="1.5" />
            <path d="m20.5 15-5-5L5 19.5" />
          </svg>
        </span>
        <span className="section-kicker">PDF TOOL</span>
        <h1>PDF to {format.toUpperCase()}</h1>
        <p>Convert each page of your PDF into a crisp {format.toUpperCase()} image.</p>
      </div>

      <div
        className={`drop-zone${drag ? " is-dragging" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDrag(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setDrag(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDrag(false);
          handleFile(event.dataTransfer.files[0]);
        }}
      >
        <input
          ref={inputRef}
          className="visually-hidden"
          type="file"
          accept="application/pdf,.pdf"
          onChange={(event) => {
            handleFile(event.target.files[0]);
            event.target.value = "";
          }}
        />
        <span className="upload-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" />
            <path d="M5 14.5v4A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-4" />
          </svg>
        </span>
        <h2>Drop your PDF here</h2>
        <p>or browse files from your device</p>
        <button
          className="primary-button"
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={loading}
        >
          Choose PDF
        </button>
        <span className="drop-note">Your file never leaves your device</span>
      </div>

      {error && <p className="status-message error-message" role="alert">{error}</p>}

      {loading && (
        <div className="loading-state" role="status">
          <span className="spinner" />
          <span>Converting your PDF…</span>
        </div>
      )}

      {images.length > 0 && (
        <section className="results-section" aria-live="polite">
          <div className="results-heading">
            <div>
              <span className="section-kicker">READY TO DOWNLOAD</span>
              <h2>{images.length} {images.length === 1 ? "page" : "pages"} converted</h2>
            </div>
            <button className="text-button" onClick={() => inputRef.current?.click()}>
              Convert another
            </button>
          </div>
          <div className="image-results">
            {images.map((image, index) => (
              <article className="result-card" key={`${index}-${image.slice(-12)}`}>
                <img src={image} alt={`Preview of PDF page ${index + 1}`} />
                <div className="result-card-footer">
                  <span>Page {index + 1}</span>
                  <a
                    className="download-button"
                    href={image}
                    download={`page-${index + 1}.${format}`}
                    aria-label={`Download page ${index + 1} as ${format.toUpperCase()}`}
                  >
                    Download <span aria-hidden="true">↓</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      <button className="mobile-back-link" onClick={onBack}>← Back to all tools</button>
    </section>
  );
}
