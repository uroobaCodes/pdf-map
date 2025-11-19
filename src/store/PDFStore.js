import { create } from "zustand";

export const usePdfStore = create((set, get) => ({
  containerRef: null, // ref to the PDF container
  setContainerRef: (ref) => set({ containerRef: ref }),

  pdfFields: [], // extracted fields from PDF
  setPdfFields: (fields) => set({ pdfFields: fields }),

  fieldMap: [], // array of mappings: { original: "f2553NameCheck", custom: "business-name" }

  // single function to add or update a mapping
  setFieldMapping: (original, custom) =>
    set((state) => {
      const exists = state.fieldMap.find((m) => m.original === original);

      // if mapping exists, replace it; otherwise, add new
      const newFieldMap = exists
        ? state.fieldMap.map((m) =>
            m.original === original ? { original, custom } : m
          )
        : [...state.fieldMap, { original, custom }];

      return { fieldMap: newFieldMap };
    }),

  // optional helper to get mapping quickly in modal
  getCustomName: (original) =>
    get().fieldMap.find((m) => m.original === original)?.custom || "",
}));
