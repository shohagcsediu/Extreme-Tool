# Extreme Tool

Extreme Tool is a browser-based toolkit for converting and editing PDF and image files. Choose a tool from the dashboard, process files locally in your browser, and download the result.

## Features

### PDF tools

| Tool | What it does |
| --- | --- |
| **PDF to JPG** | Renders every PDF page as a JPG image. Download pages individually. |
| **PDF to PNG** | Renders every PDF page as a PNG image. Download pages individually. |
| **PDF to Text** | Extracts selectable text from a PDF and downloads it as a `.txt` file. |
| **Merge PDF** | Combines multiple PDFs. Use the up/down controls to set their order before merging. |
| **Split PDF** | Exports page ranges into separate PDF files. For example, `1-3, 5, 8-10` creates three files. |
| **Rotate PDF** | Rotates all pages in a PDF by 90°, 180°, or 270°. |
| **Image to PDF** | Places one or more images into a PDF, with one image per page. Uses the browser’s print dialog. |

### Image tools

| Tool | What it does |
| --- | --- |
| **Compress image** | Re-encodes an image as a lower-quality JPG and limits its longest edge to 1920 pixels, usually reducing file size. |
| **Image converter** | Converts a supported image to PNG or JPG. Transparent areas are filled white when converting to JPG. |
| **Resize image** | Scales an image down to a chosen maximum edge while preserving its proportions. It does not enlarge smaller images. |
| **Rotate image** | Rotates an image by 90°, 180°, or 270° and exports a PNG. |
| **Add watermark** | Adds custom text to the lower-right corner of an image and exports a PNG. |

Image tools accept image formats that the browser can decode. The output format is noted by each tool.

## Run locally

### Requirements

- Node.js `20.19+` or `22.12+`
- npm
- A modern browser with JavaScript enabled

### Install and start

```bash
git clone https://github.com/shohagcsediu/Extreme-Tool.git
cd Extreme-Tool
npm install
npm run dev
```

Open the local URL printed by Vite. The project is configured with the `/Converter/` base path, so the development URL is typically:

```text
http://localhost:5173/Converter/
```

### Build and preview

```bash
npm run build
npm run preview
```

The production files are written to `dist/`. Vite prints the preview URL when the preview server starts.

### Lint

```bash
npm run lint
```

## Using the tools

1. Select a tool from the dashboard. Use **Find a tool** to filter the list.
2. Choose the file or files requested by the tool.
3. Configure the options shown (for example, merge order, split page ranges, rotation angle, or image size).
4. Start the operation and download the result.
5. Select **All tools** to return to the dashboard.

For **Image to PDF**, the browser opens its print dialog. Choose **Save as PDF** as the destination to create the PDF file. Allow pop-ups for the app if your browser blocks the dialog.

For **Split PDF**, page numbers start at 1. Separate ranges with commas; use a hyphen for a range, such as `1-3, 5, 8-10`. Each comma-separated entry becomes a separate output PDF.

## Privacy and limitations

- Files are processed in the browser; this app does not upload them to an application server.
- PDF rendering and editing use PDF.js and pdf-lib in the browser. Image processing uses browser image and canvas APIs.
- **PDF to Text** extracts selectable text only. It does not perform OCR, so scanned pages without a text layer will not produce text.
- Image-to-PDF output depends on the browser’s print-to-PDF support.
- Password-protected, damaged, unusually large, or unsupported files may fail or use significant browser memory.
- Download behavior and supported image formats depend on the browser and operating system.

## Project structure

```text
src/
  components/
    ImageTool.jsx   # Image conversion, compression, resize, rotate, watermark, and image-to-PDF
    PdfToJpg.jsx    # PDF-to-JPG and PDF-to-PNG rendering
    PdfToText.jsx   # PDF text extraction
    PdfTools.jsx    # PDF merge, split, and rotate
  App.jsx           # Dashboard, search, and tool selection
  App.css           # Dashboard and tool styling
  index.css         # Global styles
  pdfWorker.js      # PDF.js worker configuration
```

The PDF tool pages are loaded on demand so the dashboard does not need to load all PDF processing code before a tool is selected.

## Deployment

The current Vite configuration uses `/Converter/` as the base URL for deployment under that path. If deploying at a different path (such as the domain root), update the `base` value in `vite.config.js` before running `npm run build`.
