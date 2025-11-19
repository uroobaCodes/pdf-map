import { usePdfStore } from "@/store/PDFStore";
import MappingModal from "./MappingModal";
import { Button } from "../ui/button";
import { useState, useEffect, useCallback } from "react";

export default function PDFMapper() {
  const containerRef = usePdfStore((state) => state.containerRef);
  const pdfFields = usePdfStore((state) => state.pdfFields); // original PDF fields
  console.log("hello from PDFMapper:", pdfFields);

  //   here are the modal states
  const [isMapping, setIsMapping] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFieldName, setSelectedFieldName] = useState("");
  //  modal states

  //  field name given to modal
  const handleFieldClick = useCallback(
    (fieldName) => {
      if (!isMapping) return;
      setSelectedFieldName(fieldName);
      setIsModalOpen(true);
    },
    [isMapping]
  );

  // handle click on PDF page
  const handleClick = useCallback(
    (event) => {
      const canvas = event.target;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      // Convert canvas coordinates back to PDF coordinates
      // The canvas is scaled by 1.5, so divide by scale factor
      const scale = 1.5;
      const pdfX = x / scale;
      const pdfY = y / scale;

      // PDF coordinates have origin at bottom-left, but we need to account for page height
      // The canvas height gives us the scaled page height
      const pageHeight = canvas.height / scale;
      const adjustedY = pageHeight - pdfY;

      console.log("Click at canvas coords:", x, y);
      console.log("Click at PDF coords:", pdfX, adjustedY);
      console.log("All fields:", pdfFields);

      // Find the field at this click
      const clickedField = pdfFields.find((f) => {
        console.log(`Checking field ${f.name}:`, {
          clickX: pdfX,
          fieldX: f.rect.x,
          fieldXEnd: f.rect.x + f.rect.width,
          clickY: adjustedY,
          fieldY: f.rect.y,
          fieldYEnd: f.rect.y + f.rect.height,
        });
        return (
          pdfX >= f.rect.x &&
          pdfX <= f.rect.x + f.rect.width &&
          adjustedY >= f.rect.y &&
          adjustedY <= f.rect.y + f.rect.height
        );
      });

      if (clickedField) {
        handleFieldClick(clickedField.name);
        console.log("Clicked field:", clickedField);
      } else {
        alert("No PDF field detected here");
      }
    },
    [pdfFields, handleFieldClick]
  );

  // Attach listeners function - moved inside useEffect to avoid dependency issues
  // Update cursor and attach listeners based on mapping state
  useEffect(() => {
    const container = containerRef?.current;
    if (!container) return;

    const canvases = container.querySelectorAll("canvas");

    if (isMapping) {
      document.body.style.cursor = "pointer";
      canvases.forEach((canvas) => {
        canvas.addEventListener("click", handleClick);
      });
    } else {
      document.body.style.cursor = "default";
      canvases.forEach((canvas) => {
        canvas.removeEventListener("click", handleClick);
      });
    }

    // Cleanup to prevent stale closures because modal kept opening up despite the
    //   button being toggled off to stop the mapping
    return () => {
      canvases.forEach((canvas) => {
        canvas.removeEventListener("click", handleClick);
      });
    };
  }, [isMapping, handleClick, containerRef]);

  //   cursor changes:
  const handleToggleMapping = () => {
    setIsMapping((prev) => !prev);
    // Close modal when stopping mapping
    setIsModalOpen(false);
  };

  return (
    <div className="p-4">
      {/* Toggle Mapping Button */}
      <Button
        onClick={handleToggleMapping}
        variant={isMapping ? "destructive" : "default"}
        className="mb-4"
      >
        {isMapping ? "Stop Mapping" : "Enable Mapping"}
      </Button>

      {/* Modal */}
      <MappingModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        fieldName={selectedFieldName}
      >
        {/* You can add your input or buttons here */}
        <div className="flex flex-col gap-3">
          <input
            type="text"
            className="border rounded px-3 py-2"
            placeholder="Enter new field name"
          />
          <Button>Save Mapping</Button>
        </div>
      </MappingModal>

      {/* TODO: PDF Canvas goes here */}
      {/* Example connection: */}
      {/* onClick={() => handleFieldClick(field.name)} */}
    </div>
  );
}
