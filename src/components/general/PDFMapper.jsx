import { usePdfStore } from "@/store/PDFStore";
import { useModalStore } from "@/store/ModalStore";
import MappingModal from "./MappingModal";
import { Button } from "../ui/button";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useNavigate } from "react-router-dom";

export default function PDFMapper() {
  const containerRef = usePdfStore((state) => state.containerRef);
  const pdfFields = usePdfStore((state) => state.pdfFields);
  // get the scale from pdfstore here
  const scale = usePdfStore((state) => state.scale);

  // const openModal = useModalStore((state) => state.openModal);
  const { setNewActivePDFField } = useModalStore();

  const navigate = useNavigate();

  const [isMapping, setIsMapping] = useState(false);
  const [mappingSaved, setMappingSaved] = useState(false);
  const [newMappingId, setNewMappingId] = useState(null);

  const handleFieldClick = useCallback(
    (fieldName) => {
      if (!isMapping) return;
      // Open modal with the clicked original field
      console.log("PDFMapper - opening modal with fieldName:", fieldName);
      // openModal("single", [fieldName]);
      // I removed the "single" mode argument here to move the mode to modal itself
      // openModal([fieldName]);
      setNewActivePDFField(fieldName);
    },
    [isMapping, setNewActivePDFField]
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
      const pdfX = x / scale;
      const pdfY = y / scale;

      // PDF coordinates have origin at bottom-left, but we need to account for page height
      // The canvas height gives us the scaled page height
      const pageHeight = canvas.height / scale;
      const adjustedY = pageHeight - pdfY;

      // console.log("Click at canvas coords:", x, y);
      // console.log("Click at PDF coords:", pdfX, adjustedY);
      // console.log("All fields:", pdfFields);

      // Find the field at this click
      const clickedField = pdfFields.find((f) => {
        // console.log(`Checking field ${f.name}:`, {
        //   clickX: pdfX,
        //   fieldX: f.rect.x,
        //   fieldXEnd: f.rect.x + f.rect.width,
        //   clickY: adjustedY,
        //   fieldY: f.rect.y,
        //   fieldYEnd: f.rect.y + f.rect.height,
        // });
        return (
          pdfX >= f.rect.x &&
          pdfX <= f.rect.x + f.rect.width &&
          adjustedY >= f.rect.y &&
          adjustedY <= f.rect.y + f.rect.height
        );
      });

      if (clickedField) {
        handleFieldClick(clickedField.name);
        // console.log("Clicked field:", clickedField);
      } else {
        alert("No PDF field detected here");
      }
    },
    [pdfFields, handleFieldClick, scale]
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
        canvas.addEventListener("click", handleClick, { once: false });
        canvas.style.cursor = "crosshair";
      });
    } else {
      document.body.style.cursor = "default";
      canvases.forEach((canvas) => {
        canvas.removeEventListener("click", handleClick);
        canvas.style.cursor = "auto";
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
  };

  // save all of the mappings to supabase
  const saveAllMappings = async () => {
    const fieldMap = usePdfStore.getState().fieldMap;
    const pdfPath = usePdfStore.getState().pdfPath;

    if (!pdfPath) {
      alert("No PDF is loaded — cannot save mappings.");
      return;
    }

    if (!fieldMap || fieldMap.length === 0) {
      alert("No mappings to save.");
      return;
    }

    console.log("Saving to Supabase:", { pdfPath, fieldMap });

    const { data, error } = await supabase
      .from("pdf_mappings")
      .insert([
        {
          pdf_path: pdfPath, // Changed from pdf_url to pdf_path
          mappings: fieldMap, // Changed from mappings to field_mappings
        },
      ])
      .select("*")
      .single();

    if (error) {
      console.error("Supabase error:", error);
      alert(`Failed to save mappings: ${error.message}`);
      return;
    }

    // Success
    setMappingSaved(true);
    setNewMappingId(data.id);
    alert("Mappings saved successfully!");
  };

  // checking the fields here after mapping:
  const fieldMap = usePdfStore((state) => state.fieldMap);
  useEffect(() => {
    console.log("Current fieldMap in store log from PDFMapper:", fieldMap);
  }, [fieldMap]); // This will log whenever fieldMap changes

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

      {/* save all mapings to supabase */}
      <Button
        className="mt-4 ml-4"
        onClick={saveAllMappings}
        disabled={mappingSaved} // disable after save
      >
        {mappingSaved ? "Saved" : "Save All Mappings"}
      </Button>

      {/* next button */}
      {mappingSaved && (
        <Button
          className="mt-4 ml-4"
          variant="default"
          onClick={() => navigate(`/form-builder/${newMappingId}`)}
        >
          Next ➜
        </Button>
      )}

      {/* Modal, let me render it next to the pdf as a permanent side panel*/}
      {/* <MappingModal /> */}
    </div>
  );
}
