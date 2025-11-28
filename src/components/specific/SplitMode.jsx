import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "../ui/select";
import { useModalStore } from "@/store/ModalStore";
import { mappingSchema } from "@/validation/mappingSchema";
import { usePdfStore } from "@/store/PDFStore";

export default function ModalSplitMode() {
  const {
    label,
    setLabel,
    activePdfField,
    partsDraft,
    addPartDraft,
    type,
    setType,
    resetDraftForNewLabel,
  } = useModalStore();
  const [customName, setCustomName] = useState("");

  // eslint-disable-next-line no-unused-vars
  const [mode, setMode] = useState("split");

  // pdfStore
  const { addMapping, fieldMap } = usePdfStore();

  const handleMapIt = () => {
    if (!customName.trim()) return;
    addPartDraft(customName.trim());
    setCustomName("");
  };

  const handleSaveFields = async () => {
    const splitFieldObject = {
      label,
      type,
      mode,
      parts: partsDraft,
    };

    try {
      const validatedData = await mappingSchema.validate(splitFieldObject, {
        abortEarly: false, // get all validation errors
      });
      // console.log(JSON.stringify(validatedData, null, 2));
      addMapping(validatedData);
      alert("Split field is valid and added to pdf store.");
      // Later: save validatedData to PDF store
    } catch (err) {
      if (err.inner) {
        // err.inner contains all validation errors
        err.inner.forEach((e) => console.error(e.path, e.message));
        alert("Validation failed! Check console for details.");
      } else {
        console.error(err);
      }
    }
  };

  useEffect(() => {
    // console.log(JSON.stringify(fieldMap, null, 2))
    console.log(fieldMap);
  }, [fieldMap]);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Split Field Mapping</CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {/* Question / Field label */}
        <div className="space-y-2">
          <Label>Mode: {mode}</Label>
          <Input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Enter a meaningful question"
          />
        </div>
        <div className="space-y-2">
          <Label>Field Type</Label>
          <Select value={type} onValueChange={(val) => setType(val)}>
            <SelectTrigger>
              <SelectValue placeholder="Select field type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="text">Text</SelectItem>
              <SelectItem value="number">Number</SelectItem>
              <SelectItem value="checkbox">Checkbox</SelectItem>
              <SelectItem value="radio">Radio</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Mapped parts list */}
        {partsDraft.length > 0 && (
          <Card className="bg-muted">
            <CardHeader>
              <CardTitle className="text-sm">Mapped Parts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {partsDraft.map((p, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center bg-background p-2 rounded"
                >
                  <span className="text-primary">{p.field}</span>
                  <span className="font-medium text-foreground">{p.name}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Active PDF field mapping */}
        {!activePdfField && (
          <p className="text-sm text-muted-foreground">
            Click on the "Enabale Mapping" button and then a PDF field to start
            mapping
          </p>
        )}
        {activePdfField && (
          <Card className="bg-muted p-3 rounded grid gap-2">
            <Label className="text-sm font-medium">
              Field: {activePdfField}
            </Label>
            <Input
              placeholder="Enter custom field name..."
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
            />
            <Button onClick={handleMapIt}>Map It</Button>
          </Card>
        )}

        {/* Bottom buttons */}
        <div className="flex justify-between mt-4">
          <Button
            variant="outline"
            onClick={() => {
              resetDraftForNewLabel();
              setCustomName(""); // also reset the local input
            }}
          >
            Reset
          </Button>

          <Button onClick={handleSaveFields}>Save Fields</Button>
        </div>
      </CardContent>
    </Card>
  );
}
