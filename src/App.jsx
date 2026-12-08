import { lazy, Suspense, useMemo, useState } from "react";
import ImageTool from "./components/ImageTool";
import "./App.css";

const PdfToJpg = lazy(() => import("./components/PdfToJpg"));
const PdfToText = lazy(() => import("./components/PdfToText"));
const PdfTools = lazy(() => import("./components/PdfTools"));

const tools = [
  {
    id: "pdf-to-jpg",
    name: "PDF to JPG",
    description: "Turn every page of a PDF into a high-quality image.",
    category: "PDF",
    icon: "image",
    color: "violet",
    label: "Popular",
  },
  {
    id: "pdf-to-png",
    name: "PDF to PNG",
    description: "Export PDF pages as sharp PNG images.",
    category: "PDF",
    icon: "image",
    color: "blue",
  },
  {
    id: "pdf-to-text",
    name: "PDF to Text",
    description: "Extract selectable text from a PDF into a text file.",
    category: "PDF",
    icon: "text",
    color: "orange",
  },
  {
    id: "pdf-merge",
    name: "Merge PDF",
    description: "Combine PDFs and arrange them in your preferred order.",
    category: "PDF",
    icon: "merge",
    color: "violet",
    label: "Popular",
  },
  {
    id: "pdf-split",
    name: "Split PDF",
    description: "Save selected page ranges as separate PDF files.",
    category: "PDF",
    icon: "split",
    color: "blue",
  },
  {
    id: "pdf-rotate",
    name: "Rotate PDF",
    description: "Rotate all pages of a PDF in one step.",
    category: "PDF",
    icon: "rotate",
    color: "green",
  },
  {
    id: "image-to-pdf",
    name: "Image to PDF",
    description: "Combine your images into a PDF, right in your browser.",
    category: "PDF",
    icon: "file",
    color: "blue",
  },
  {
    id: "image-compressor",
    name: "Compress image",
    description: "Make image files smaller and easier to share.",
    category: "Image",
    icon: "compress",
    color: "green",
  },
  {
    id: "image-converter",
    name: "Image converter",
    description: "Convert images between PNG and JPG formats.",
    category: "Image",
    icon: "arrows",
    color: "orange",
  },
  {
    id: "image-resizer",
    name: "Resize image",
    description: "Scale an image to a size that works for you.",
    category: "Image",
    icon: "resize",
    color: "green",
  },
  {
    id: "image-rotate",
    name: "Rotate image",
    description: "Turn an image clockwise or counterclockwise.",
    category: "Image",
    icon: "rotate",
    color: "blue",
  },
  {
    id: "image-watermark",
    name: "Add watermark",
    description: "Stamp your image with a custom text watermark.",
    category: "Image",
    icon: "text",
    color: "orange",
  },
];

const iconPaths = {
  image: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="m20.5 15-5-5L5 19.5" />
    </>
  ),
  file: (
    <>
      <path d="M13 2.75H6.5A2.5 2.5 0 0 0 4 5.25v13.5a2.5 2.5 0 0 0 2.5 2.5h11a2.5 2.5 0 0 0 2.5-2.5V9.75Z" />
      <path d="M13 2.75v7h7M8 14h8M8 17.5h8" />
    </>
  ),
  compress: (
    <>
      <path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3M9 9l-5-5m11 11 5 5m0-16-5 5M4 20l5-5" />
    </>
  ),
  arrows: (
    <>
      <path d="M7 7h13l-3-3m3 3-3 3M17 17H4l3 3m-3-3 3-3" />
    </>
  ),
  text: (
    <>
      <path d="M5 5h14M12 5v14M8 19h8" />
      <path d="M7.5 9.5h9" />
    </>
  ),
  resize: (
    <>
      <path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3" />
      <path d="M9 9h6v6H9z" />
    </>
  ),
  merge: (
    <>
      <rect x="3.5" y="3.5" width="7" height="9" rx="1.5" />
      <rect x="13.5" y="11.5" width="7" height="9" rx="1.5" />
      <path d="M7 16h10m-3-3 3 3-3 3" />
    </>
  ),
  split: (
    <>
      <path d="M4 5h6v6H4zM14 13h6v6h-6z" />
      <path d="m10 8 4 4m-4 0 4-4M7 11v5a2 2 0 0 0 2 2h5" />
    </>
  ),
  rotate: (
    <>
      <path d="M20 7v5h-5M4 17v-5h5" />
      <path d="M6.1 9a6.5 6.5 0 0 1 11-2L20 12M4 12l2.9 5a6.5 6.5 0 0 0 11-2" />
    </>
  ),
};

function ToolIcon({ name }) {
  return (
    <svg
      aria-hidden="true"
      className="tool-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

function ToolGrid({ onSelect }) {
  const [query, setQuery] = useState("");
  const filteredTools = useMemo(
    () =>
      tools.filter((tool) =>
        `${tool.name} ${tool.description} ${tool.category}`
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      ),
    [query],
  );

  return (
    <main className="dashboard">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Convertly home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>convertly</span>
        </a>
        <span className="topbar-note">
          Free tools <span aria-hidden="true">·</span> Files stay on your device
        </span>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            YOUR EVERYDAY FILE TOOLKIT
          </span>
          <h1>
            Files, meet
            <br />
            <span>their better format.</span>
          </h1>
          <p>
            Simple tools to convert and optimize your files. No uploads, no
            fuss — just pick a tool and get going.
          </p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-glow" />
          <div className="art-file art-file-back">
            <span className="art-file-fold" />
            <span className="art-file-line" />
            <span className="art-file-line short" />
          </div>
          <div className="art-file art-file-front">
            <span className="art-image">
              <span />
              <i />
            </span>
            <span className="art-file-line" />
          </div>
          <span className="art-sparkle sparkle-one">✦</span>
          <span className="art-sparkle sparkle-two">✧</span>
        </div>
      </section>

      <section className="tools-section" aria-labelledby="tools-heading">
        <div className="section-heading">
          <div>
            <span className="section-kicker">MADE FOR GETTING THINGS DONE</span>
            <h2 id="tools-heading">Explore tools</h2>
          </div>
          <label className="search-box">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.5 4.5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a tool"
              aria-label="Find a tool"
            />
          </label>
        </div>

        {filteredTools.length > 0 ? (
          <div className="tools-grid">
            {filteredTools.map((tool, index) => (
              <button
                className="tool-card"
                key={tool.id}
                onClick={() => onSelect(tool.id)}
                style={{ "--card-index": index }}
              >
                <span className={`tool-card-icon ${tool.color}`}>
                  <ToolIcon name={tool.icon} />
                </span>
                {tool.label && <span className="tool-badge">{tool.label}</span>}
                <span className="tool-card-category">{tool.category}</span>
                <span className="tool-card-title">{tool.name}</span>
                <span className="tool-card-description">{tool.description}</span>
                <span className="tool-card-action">
                  Open tool <span aria-hidden="true">↗</span>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="empty-search">
            <span>No tools match “{query}”.</span>
            <button onClick={() => setQuery("")}>Clear search</button>
          </div>
        )}
      </section>

      <footer className="dashboard-footer">
        <span>
          <span className="privacy-dot" /> Private by design
        </span>
        <span>Your files are processed locally in your browser.</span>
      </footer>
    </main>
  );
}

export default function App() {
  const [activeTool, setActiveTool] = useState(null);

  if (!activeTool) {
    return <ToolGrid onSelect={setActiveTool} />;
  }

  return (
    <main className="tool-page">
      <header className="tool-page-topbar">
        <button className="back-button" onClick={() => setActiveTool(null)}>
          <span aria-hidden="true">←</span> All tools
        </button>
        <a className="brand" href="/" onClick={(event) => {
          event.preventDefault();
          setActiveTool(null);
        }}>
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>convertly</span>
        </a>
        <span className="topbar-note">Private by design</span>
      </header>
      <Suspense
        fallback={
          <div className="tool-loading" role="status">
            <span className="spinner" />
            Loading tool…
          </div>
        }
      >
        {activeTool === "pdf-to-jpg" || activeTool === "pdf-to-png" ? (
          <PdfToJpg
            format={activeTool === "pdf-to-png" ? "png" : "jpg"}
            onBack={() => setActiveTool(null)}
          />
        ) : activeTool === "pdf-to-text" ? (
          <PdfToText onBack={() => setActiveTool(null)} />
        ) : ["pdf-merge", "pdf-split", "pdf-rotate"].includes(activeTool) ? (
          <PdfTools
            toolId={activeTool}
            onBack={() => setActiveTool(null)}
          />
        ) : (
          <ImageTool
            toolId={activeTool}
            onBack={() => setActiveTool(null)}
          />
        )}
      </Suspense>
    </main>
  );
}
