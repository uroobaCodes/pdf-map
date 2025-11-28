import { useState } from "react";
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
import { Alert, AlertDescription } from "../ui/alert";
import { useModalStore } from "@/store/ModalStore";
import { mappingSchema } from "@/validation/mappingSchema";
import { usePdfStore } from "@/store/PDFStore";

export default function SingleMode() {
  const {
    label,
    setLabel,
    activePdfField,
    type,
    setType,
    resetDraftForNewLabel,
    singlePart,
    addSinglePart,
  } = useModalStore();

  const [customName, setCustomName] = useState("");

  // eslint-disable-next-line no-unused-vars
  const [mode, setMode] = useState("single");

  // pdfStore
  const { addMapping } = usePdfStore();

  const handleLockIt = () => {
    if (!customName.trim()) return;
    addSinglePart(customName.trim());
    setCustomName("");
  };

  const handleSaveFields = async () => {
    const singleFieldObject = {
      label,
      type,
      mode,
      parts: [singlePart],
    };

    try {
      // Validate against Yup schema
      const validatedData = await mappingSchema.validate(singleFieldObject, {
        abortEarly: false, // catch all validation errors
      });

      console.log("✅ Yup validation passed:", validatedData);
      addMapping(validatedData);
      alert("Single field is added to pdf store.");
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

  //   for locked field

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Single Field Mapping</CardTitle>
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

        {/* mapped parts */}
        {singlePart && (
          <Card className="bg-secondary p-3 rounded">
            <Label className="font-medium">Mapped Part</Label>
            <ul className="text-sm mt-2 space-y-1">
              {[singlePart].map((p, idx) => (
                <li key={idx}>
                  <span className="font-semibold">{p.name}</span>
                  <span className="text-muted-foreground"> → {p.field}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* Active PDF field mapping */}
        {!activePdfField && (
          <p className="text-sm text-muted-foreground">
            Click on the "Enabale Mapping" button and then a PDF field to start
            mapping.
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
            <Button onClick={handleLockIt}>Lock It</Button>
          </Card>
        )}

        {/* reset the form alert */}
        <Alert variant="default">
          <AlertDescription>
            Reset the form before adding fields to avoid unexpected data
            conflicts.
          </AlertDescription>
        </Alert>

        {/* Bottom buttons */}
        <div className="flex justify-between mt-4">
          <Button
            variant="outline"
            onClick={() => {
              resetDraftForNewLabel();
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
