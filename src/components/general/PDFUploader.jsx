import { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf";
import pdfjsWorker from "pdfjs-dist/legacy/build/pdf.worker.min?url";
import { PDFDocument } from "pdf-lib";
import { usePdfStore } from "@/store/PDFStore";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export default function PDFUploader() {
  const [fileName, setFileName] = useState("");
  const containerRef = useRef(null);

  const setContainerRef = usePdfStore((state) => state.setContainerRef);
  const setPdfFields = usePdfStore((state) => state.setPdfFields);

  useEffect(() => {
    setContainerRef(containerRef);
  }, []);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const arrayBuffer = await file.arrayBuffer();
    renderPdf(arrayBuffer);
    await extractPdfFields(arrayBuffer);
  };

  const renderPdf = async (pdfBytes) => {
    const pdfDoc = await pdfjsLib.getDocument({ data: pdfBytes }).promise;
    const container = containerRef.current;
    container.innerHTML = ""; // clear previous pages

    for (let i = 1; i <= pdfDoc.numPages; i++) {
      const page = await pdfDoc.getPage(i);
      const scale = 1.5;
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      canvas.style.border = "1px solid rgba(0,0,0,0.08)";
      canvas.style.borderRadius = "6px";

      const ctx = canvas.getContext("2d");
      await page.render({ canvasContext: ctx, viewport }).promise;

      container.appendChild(canvas);
    }
  };

  const extractPdfFields = async (pdfBytes) => {
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const form = pdfDoc.getForm();
    const fields = form.getFields().map((field) => {
      const widget = field.acroField.getWidgets()[0];
      const rect = widget.getRectangle(); // [x1, y1, x2, y2]
      // console.log("Field Rect.x:", rect.x, field.getName());
      return {
        name: field.getName(),
        type: field.constructor.name,
        rect: {
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
        },
      };
    });
    setPdfFields(fields);
    // console.log(fields);
  };

  return (
    <div className="p-6 flex flex-col items-center">
      <h2 className="text-xl font-semibold mb-4">Upload PDF</h2>

      <div className="flex items-center gap-4 mb-4">
        <label htmlFor="pdf-upload" className="cursor-pointer">
          <Button asChild>
            <span>Choose PDF</span>
          </Button>
        </label>
        <input
          id="pdf-upload"
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          className="hidden"
        />
        {fileName && (
          <p className="text-sm text-muted-foreground">Selected: {fileName}</p>
        )}
      </div>

      <div
        ref={containerRef}
        className="w-6xl h-[500px] border border-gray-200 rounded-md overflow-auto flex flex-col items-center gap-4 p-4"
      >
        <p className="text-center text-gray-400">PDF pages will appear here</p>
      </div>
    </div>
  );
}
