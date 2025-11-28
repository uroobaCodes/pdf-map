import { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf";
import pdfjsWorker from "pdfjs-dist/legacy/build/pdf.worker.min?url";
import { PDFDocument } from "pdf-lib";
import { usePdfStore } from "@/store/PDFStore";
import { supabase } from "@/lib/supabase";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export default function PDFUploader() {
  const [fileName, setFileName] = useState("");
  const containerRef = useRef(null);

  const setContainerRef = usePdfStore((state) => state.setContainerRef);
  const setPdfFields = usePdfStore((state) => state.setPdfFields);

  // get the scale from pdfstore here
  const scale = usePdfStore((state) => state.scale);

  useEffect(() => {
    setContainerRef(containerRef);
  }, [containerRef, setContainerRef]);

  // storing pdf in supabase (trying) and then using arraybuffer to render and extract fields
  // handleFileChange
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const arrayBuffer = await file.arrayBuffer();

    // --- Upload to Supabase private bucket ---
    const { data, error } = await supabase.storage
      .from("client-pdfs")
      .upload(`private/${file.name}`, file, { upsert: true });

    if (error) {
      console.error("Supabase upload error:", error);
      alert("Failed to upload PDF");
      return;
    }

    const pdfPath = data.path;
    usePdfStore.getState().setPdfPath(pdfPath);

    // --- Generate signed URL to render PDF ---
    const { data: signedData, error: signedError } = await supabase.storage
      .from("client-pdfs")
      .createSignedUrl(pdfPath, 24 * 60 * 60); // 86400 seconds = 24 hours.

    if (signedError) {
      console.error("Error creating signed URL:", signedError);
      alert("Failed to generate PDF URL");
      return;
    }

    usePdfStore.getState().setSignedPdfUrl(signedData.signedUrl);

    console.log(
      "PDF uploaded. Path:",
      pdfPath,
      "Signed URL:",
      signedData.signedUrl
    );

    // --- Render PDF in canvas ---
    renderPdf(arrayBuffer);
    await extractPdfFields(arrayBuffer);
  };
  // handle file change ends here

  const renderPdf = async (pdfBytes) => {
    const pdfDoc = await pdfjsLib.getDocument({ data: pdfBytes }).promise;
    const container = containerRef.current;
    container.innerHTML = ""; // clear previous pages

    for (let i = 1; i <= pdfDoc.numPages; i++) {
      const page = await pdfDoc.getPage(i);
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
        className="w-[800px] h-[500px] border border-gray-200 rounded-md overflow-auto flex flex-col items-center gap-4 p-4"
      >
        <p className="text-center text-gray-400">PDF pages will appear here</p>
      </div>
    </div>
  );
}
