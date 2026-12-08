import { useRef, useState } from "react";

const toolDetails = {
  "image-to-pdf": {
    title: "Image to PDF",
    description: "Turn one or more images into a PDF document.",
    eyebrow: "PDF TOOL",
    accept: "image/*",
    multiple: true,
    action: "Create PDF",
    tip: "Select multiple images to place each one on its own page.",
  },
  "image-compressor": {
    title: "Compress image",
    description: "Reduce an image’s file size and download a lighter JPG.",
    eyebrow: "IMAGE TOOL",
    accept: "image/*",
    multiple: false,
    action: "Compress image",
    tip: "Images are resized to a maximum of 1920 pixels and saved as JPG.",
  },
  "image-converter": {
    title: "Image converter",
    description: "Convert an image between PNG and JPG formats.",
    eyebrow: "IMAGE TOOL",
    accept: "image/*",
    multiple: false,
    action: "Convert image",
    tip: "Choose an image and select the format you need.",
  },
  "image-resizer": {
    title: "Resize image",
    description: "Scale an image down while keeping its original proportions.",
    eyebrow: "IMAGE TOOL",
    accept: "image/*",
    multiple: false,
    action: "Resize image",
    tip: "The longest edge will be no larger than your chosen size. Images are not enlarged.",
  },
  "image-rotate": {
    title: "Rotate image",
    description: "Rotate an image and save a PNG copy.",
    eyebrow: "IMAGE TOOL",
    accept: "image/*",
    multiple: false,
    action: "Rotate image",
    tip: "Choose an angle and download the rotated image as a PNG.",
  },
  "image-watermark": {
    title: "Add watermark",
    description: "Add a custom text watermark to an image.",
    eyebrow: "IMAGE TOOL",
    accept: "image/*",
    multiple: false,
    action: "Add watermark",
    tip: "Your watermark is placed in the lower-right corner of the image.",
  },
};

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => resolve({ image, url });
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not open ${file.name}.`));
    };
    image.src = url;
  });
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getOutputName(file, extension) {
  const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
  return `${baseName}.${extension}`;
}

export default function ImageTool({ toolId, onBack }) {
  const inputRef = useRef(null);
  const detail = toolDetails[toolId];
  const [files, setFiles] = useState([]);
  const [targetFormat, setTargetFormat] = useState("png");
  const [maxEdge, setMaxEdge] = useState("1200");
  const [rotation, setRotation] = useState("90");
  const [watermarkText, setWatermarkText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const handleFiles = (selectedFiles) => {
    const imageFiles = Array.from(selectedFiles).filter((file) =>
      file.type.startsWith("image/"),
    );
    if (imageFiles.length === 0) {
      setError("Choose a supported image file to continue.");
      setFiles([]);
      return;
    }
    setError("");
    setNotice("");
    setFiles(detail.multiple ? imageFiles : imageFiles.slice(0, 1));
  };

  const createPdf = async () => {
    const popup = window.open("", "_blank");
    if (!popup) {
      setError("Your browser blocked the print window. Allow pop-ups and try again.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");
    try {
      const imageUrls = [];
      for (const file of files) {
        const { url } = await loadImage(file);
        imageUrls.push(url);
      }

      const imagesMarkup = imageUrls
        .map((url) => `<img src="${url}" alt="" />`)
        .join("");
      popup.document.open();
      popup.document.write(`<!doctype html>
        <html><head><title>Images to PDF</title>
        <style>
          @page { margin: 0; size: auto; }
          * { box-sizing: border-box; }
          body { margin: 0; font-family: Arial, sans-serif; }
          img { display: block; width: 100%; height: 100vh; object-fit: contain; page-break-after: always; }
          img:last-child { page-break-after: auto; }
          @media screen { body { padding: 24px; background: #f1f5f9; } img { height: calc(100vh - 48px); margin-bottom: 24px; background: white; } }
        </style></head>
        <body>${imagesMarkup}
        <script>
          const images = Array.from(document.images);
          Promise.all(images.map((image) => image.decode())).then(() => {
            setTimeout(() => window.print(), 250);
          });
        </script></body></html>`);
      popup.document.close();
      setNotice("In the print dialog, choose “Save as PDF” to download your document.");
    } catch (conversionError) {
      popup.close();
      console.error("Image to PDF conversion failed:", conversionError);
      setError("We couldn’t prepare those images. Please try different files.");
    } finally {
      setBusy(false);
    }
  };

  const convertImage = async () => {
    if (toolId === "image-watermark" && !watermarkText.trim()) {
      setError("Enter the watermark text first.");
      return;
    }
    if (
      toolId === "image-resizer" &&
      (!Number.isInteger(Number(maxEdge)) || Number(maxEdge) < 1 || Number(maxEdge) > 8192)
    ) {
      setError("Choose a maximum edge between 1 and 8192 pixels.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");
    try {
      const file = files[0];
      const { image } = await loadImage(file);
      const canvas = document.createElement("canvas");
      const isCompressing = toolId === "image-compressor";
      const isResizing = toolId === "image-resizer";
      const isRotating = toolId === "image-rotate";
      const isWatermarking = toolId === "image-watermark";
      const requestedEdge = Number(maxEdge);
      const longestSide = Math.max(image.naturalWidth, image.naturalHeight);
      const scale = isCompressing
        ? Math.min(1, 1920 / longestSide)
        : isResizing
          ? Math.min(1, requestedEdge / longestSide)
          : 1;
      const angle = isRotating ? Number(rotation) : 0;
      const swapsDimensions = angle === 90 || angle === 270;
      canvas.width = Math.max(
        1,
        Math.round((swapsDimensions ? image.naturalHeight : image.naturalWidth) * scale),
      );
      canvas.height = Math.max(
        1,
        Math.round((swapsDimensions ? image.naturalWidth : image.naturalHeight) * scale),
      );
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Could not create an image canvas.");
      if (isCompressing || (toolId === "image-converter" && targetFormat === "jpg")) {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      if (isRotating) {
        context.translate(canvas.width / 2, canvas.height / 2);
        context.rotate((angle * Math.PI) / 180);
        context.drawImage(
          image,
          -(image.naturalWidth * scale) / 2,
          -(image.naturalHeight * scale) / 2,
          image.naturalWidth * scale,
          image.naturalHeight * scale,
        );
      } else {
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
      }

      if (isWatermarking) {
        const fontSize = Math.max(16, Math.round(Math.min(canvas.width, canvas.height) * 0.045));
        const margin = Math.max(14, Math.round(fontSize * 0.55));
        context.save();
        context.font = `600 ${fontSize}px system-ui, sans-serif`;
        context.textAlign = "right";
        context.textBaseline = "bottom";
        context.fillStyle = "rgba(255, 255, 255, 0.94)";
        context.shadowColor = "rgba(0, 0, 0, 0.7)";
        context.shadowBlur = Math.max(2, fontSize * 0.15);
        context.fillText(
          watermarkText.trim(),
          canvas.width - margin,
          canvas.height - margin,
          Math.max(1, canvas.width - margin * 2),
        );
        context.restore();
      }

      const mimeType = isCompressing
        ? "image/jpeg"
        : toolId === "image-converter" && targetFormat === "jpg"
          ? "image/jpeg"
          : "image/png";
      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, mimeType, isCompressing ? 0.72 : 0.92),
      );
      if (!blob) throw new Error("The browser could not export this image.");

      const extension = isCompressing
        ? "jpg"
        : toolId === "image-converter"
          ? targetFormat
          : "png";
      downloadBlob(blob, getOutputName(file, extension));
      setNotice(
        isCompressing
          ? "Your compressed JPG is ready."
          : isResizing
            ? `Your resized PNG is ready (${canvas.width} × ${canvas.height} px).`
            : isRotating
              ? "Your rotated PNG is ready."
              : isWatermarking
                ? "Your watermarked PNG is ready."
                : `Your ${targetFormat.toUpperCase()} image is ready.`,
      );
    } catch (conversionError) {
      console.error("Image conversion failed:", conversionError);
      setError("We couldn’t process that image. Please try another file.");
    } finally {
      setBusy(false);
    }
  };

  const handleAction = () => {
    if (files.length === 0) {
      setError("Choose an image first.");
      return;
    }
    if (toolId === "image-to-pdf") {
      createPdf();
    } else {
      convertImage();
    }
  };

  return (
    <section className="converter-shell">
      <div className="converter-heading">
        <span className="converter-icon blue">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M13 2.75H6.5A2.5 2.5 0 0 0 4 5.25v13.5a2.5 2.5 0 0 0 2.5 2.5h11a2.5 2.5 0 0 0 2.5-2.5V9.75Z" />
            <path d="M13 2.75v7h7M8 14h8M8 17.5h8" />
          </svg>
        </span>
        <span className="section-kicker">{detail.eyebrow}</span>
        <h1>{detail.title}</h1>
        <p>{detail.description}</p>
      </div>

      <div className="image-tool-panel">
        <input
          ref={inputRef}
          className="visually-hidden"
          type="file"
          accept={detail.accept}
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
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" />
              <path d="M5 14.5v4A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-4" />
            </svg>
          </span>
          <span className="upload-title">
            {files.length ? `${files.length} image${files.length === 1 ? "" : "s"} selected` : "Choose image files"}
          </span>
          <span className="upload-description">
            {files.length ? "Click to choose different files" : detail.multiple ? "Select one or more images" : "Select an image from your device"}
          </span>
        </button>

        {files.length > 0 && (
          <ul className="selected-files">
            {files.map((file, index) => <li key={`${file.name}-${file.size}-${index}`}>{file.name}</li>)}
          </ul>
        )}

        {toolId === "image-converter" && (
          <label className="format-select">
            <span>Convert to</span>
            <select value={targetFormat} onChange={(event) => setTargetFormat(event.target.value)}>
              <option value="png">PNG</option>
              <option value="jpg">JPG</option>
            </select>
          </label>
        )}
        {toolId === "image-resizer" && (
          <label className="format-select">
            <span>Maximum edge (px)</span>
            <input
              className="size-input"
              type="number"
              min="1"
              max="8192"
              step="1"
              value={maxEdge}
              onChange={(event) => setMaxEdge(event.target.value)}
            />
          </label>
        )}
        {toolId === "image-rotate" && (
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
        {toolId === "image-watermark" && (
          <label className="format-select watermark-input">
            <span>Watermark text</span>
            <input
              className="range-input"
              type="text"
              value={watermarkText}
              maxLength={80}
              onChange={(event) => setWatermarkText(event.target.value)}
              placeholder="Your name or brand"
            />
          </label>
        )}

        <p className="tool-tip">{detail.tip}</p>
        <button
          className="primary-button action-button"
          type="button"
          onClick={handleAction}
          disabled={busy}
        >
          {busy ? "Working…" : detail.action}
        </button>
      </div>

      {error && <p className="status-message error-message" role="alert">{error}</p>}
      {notice && <p className="status-message success-message" role="status">{notice}</p>}
      <button className="mobile-back-link" onClick={onBack}>← Back to all tools</button>
    </section>
  );
}
