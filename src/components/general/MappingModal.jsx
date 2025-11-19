import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { usePdfStore } from "@/store/PDFStore";

export default function MappingModal({ open, onOpenChange, fieldName }) {
  const [customName, setCustomName] = React.useState("");
  const setFieldMapping = usePdfStore((state) => state.setFieldMapping);
  const getCustomName = usePdfStore((state) => state.getCustomName);

  // Load existing custom name if it exists
  React.useEffect(() => {
    if (!fieldName) return;
    const existing = getCustomName(fieldName) || "";
    setCustomName(existing);
  }, [fieldName, getCustomName]);

  const handleSave = () => {
    if (!fieldName) return;
    setFieldMapping(fieldName, customName);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Map PDF Field</DialogTitle>
          <DialogDescription>
            Original field: <span className="font-semibold">{fieldName}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 flex flex-col gap-3">
          <input
            type="text"
            className="border rounded px-3 py-2"
            placeholder="Enter custom field name"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
          />
          <Button onClick={handleSave} className="self-end">
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
