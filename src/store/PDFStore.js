// src/stores/pdfStore.js
import { create } from "zustand";

export const usePdfStore = create((set) => ({
  // scale
  scale: 1.3,

  containerRef: null,
  setContainerRef: (ref) => set({ containerRef: ref }),

  // these are the pdf fields we give to our side panel when we click the fields during mapping
  // not field+custom but just the field from the pdf
  pdfFields: [],
  // we set these fields in uploader
  setPdfFields: (fields) => set({ pdfFields: fields }),

  // we are using fieldMap in PDFMapper (saveAllMappings function)
  // to get all the fields and save to supabase
  fieldMap: [],
  // need addMapping and other functions according to new data structure
  addMapping: (mappingObject) =>
    set((state) => ({
      fieldMap: [...state.fieldMap, mappingObject],
    })),

  updateMapping: (index, mappingObject) =>
    set((state) => {
      const updated = [...state.fieldMap];
      updated[index] = mappingObject;
      return { fieldMap: updated };
    }),

  deleteMapping: (index) =>
    set((state) => ({
      fieldMap: state.fieldMap.filter((_, i) => i !== index),
    })),

  resetMappings: () => set({ fieldMap: [] }),
  // mappings above

  pdfPath: "",
  setPdfPath: (path) => set({ pdfPath: path }),

  signedPdfUrl: "",
  setSignedPdfUrl: (url) => set({ signedPdfUrl: url }),
}));
