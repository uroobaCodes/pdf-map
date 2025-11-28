import { create } from "zustand";
// import { usePdfStore } from "./PDFStore";

export const useModalStore = create((set, get) => ({
  activePdfField: null,
  label: "",
  type: "text",
  mode: null,
  partsDraft: [],
  singlePart: null,

  // for split mode:
  setNewActivePDFField: (field) => {
    set({ activePdfField: field });
  },

  addPartDraft: (name) => {
    const { activePdfField, partsDraft } = get();
    if (!activePdfField || !name) return;

    set({
      partsDraft: [...partsDraft, { field: activePdfField, name }],
      activePdfField: null, // clear after mapping
    });
  },
  //  split

  // for single mode:
  addSinglePart: (name) => {
    const { activePdfField } = get();
    if (!activePdfField || !name) return;

    set({
      singlePart: { field: activePdfField, name },
      activePdfField: null,
    });
  },

  // single

  // reset fields in split-modal
  resetDraftForNewLabel: () => {
    set({
      label: "", // clear the question/label
      type: "text", // reset type to default
      partsDraft: [], // clear mapped parts
      activePdfField: null, // clear current selected field
      singlePart: null, // clear single part as well
    });
  },

  // Set mode after user chooses Single/Split
  setMode: (mode) => {
    set({ mode });
  },

  // Set question text
  setLabel: (l) => set({ label: l }),
  resetLabel: () => set({ label: "" }),

  // Set field type
  setType: (type) => set({ type }),
}));
