import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { PDFDocument } from "pdf-lib";
import { usePdfStore } from "@/store/PDFStore";

export default function TestFormBuilder() {
  const { mappingId } = useParams();
  const [mapping, setMapping] = useState(null);
  const [formValues, setFormValues] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // pdfStore
  const { signedPdfUrl, setSignedPdfUrl } = usePdfStore();

  // 1️⃣ Load mapping from Supabase
  useEffect(() => {
    const loadMapping = async () => {
      setIsLoading(true);
      try {
        const { data, error: queryError } = await supabase
          .from("pdf_mappings")
          .select("*")
          .eq("id", mappingId)
          .single();

        if (queryError) throw queryError;
        setMapping(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    if (mappingId) loadMapping();
  }, [mappingId]);

  if (isLoading) return <p>Loading mapping…</p>;
  if (error) return <p className="text-red-500">Error: {error}</p>;
  if (!mapping) return <p>No mapping found.</p>;

  const handleChange = (name, value) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleAutofillPDF = async () => {
    try {
      // 1. Get signed URL
      const { data: pdfUrlData, error: urlError } = await supabase.storage
        .from("client-pdfs") // your bucket
        .createSignedUrl(mapping.pdf_path, 60);

      if (urlError) throw urlError;

      const pdfBytes = await fetch(pdfUrlData.signedUrl).then((res) =>
        res.arrayBuffer()
      );

      // 2. Load PDF
      const pdfDoc = await PDFDocument.load(pdfBytes);
      const form = pdfDoc.getForm();

      // 3. Fill fields
      mapping.mappings.forEach((field) => {
        if (field.mode === "single") {
          const pdfField = form.getTextField(
            field.parts?.[0]?.field || field.label
          );
          pdfField.setText(
            formValues[field.parts?.[0]?.name || field.label] || ""
          );
        } else if (field.mode === "split") {
          field.parts.forEach((part) => {
            const pdfField = form.getTextField(part.field);
            pdfField.setText(formValues[part.name] || "");
          });
        }
      });

      // 4. Save to blob and display
      const filledPdfBytes = await pdfDoc.save();
      const blob = new Blob([filledPdfBytes], { type: "application/pdf" });
      const blobUrl = URL.createObjectURL(blob);
      setSignedPdfUrl(blobUrl); // display in iframe
    } catch (err) {
      console.error("Autofill error:", err);
      alert("Failed to autofill PDF. Check console.");
    }
  };

  return (
    <div className="p-4 space-y-6">
      <h1 className="text-xl font-bold mb-4">Test Form Builder</h1>

      {/* Two-column layout */}
      <div className="flex gap-6">
        {/* Left column: React form */}
        <div className="flex-1 space-y-4">
          {mapping.mappings.map((field, idx) => (
            <div key={idx} className="space-y-2">
              <label className="block font-medium">{field.label}</label>

              {field.mode === "single" && (
                <input
                  type={field.type || "text"}
                  value={
                    formValues[field.parts?.[0]?.name || field.label] || ""
                  }
                  onChange={(e) =>
                    handleChange(
                      field.parts?.[0]?.name || field.label,
                      e.target.value
                    )
                  }
                  className="border p-2 w-full rounded"
                />
              )}

              {field.mode === "split" && (
                <div className="flex gap-2">
                  {field.parts.map((part, i) => (
                    <input
                      key={i}
                      type={field.type || "text"}
                      value={formValues[part.name] || ""}
                      placeholder={part.name}
                      onChange={(e) => handleChange(part.name, e.target.value)}
                      className="border p-2 rounded w-1/2"
                    />
                  ))}
                </div>
              )}
            </div>
          ))}

          <button
            onClick={handleAutofillPDF}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            Autofill PDF
          </button>
        </div>

        {/* Right column: PDF */}
        <div className="flex-1">
          {signedPdfUrl && (
            <iframe
              src={`/pdfjs/web/viewer.html?file=${encodeURIComponent(
                signedPdfUrl
              )}`}
              width="100%"
              height="800px"
              className="border"
            />
          )}
        </div>
      </div>
    </div>
  );
}
