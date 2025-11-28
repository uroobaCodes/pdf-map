import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useModalStore } from "@/store/ModalStore";
import ModalSplitMode from "../specific/SplitMode";
import SingleMode from "../specific/SingleMode";

export default function ModeSelectionPanel() {
  const { mode, setMode } = useModalStore();

  return (
    <Card className="fixed right-0 top-0 h-full w-96 border-l-2 border-amber-400 bg-slate-400 p-4 overflow-auto shadow-lg">
      <CardHeader className="flex flex-col gap-2">
        {/* Back button: only show if a mode is selected */}
        {mode !== null && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMode(null)}
            className="self-start"
          >
            ← Back
          </Button>
        )}
        <CardTitle>Map Fields</CardTitle>
      </CardHeader>

      <CardContent>
        {/* Mode selection */}
        {mode === null && (
          <div className="flex gap-4 mt-2 justify-center">
            <Button onClick={() => setMode("single")}>Single Field</Button>
            <Button onClick={() => setMode("split")}>Split Field</Button>
          </div>
        )}

        {/* Mode-specific content */}
        {mode === "single" && <SingleMode />}
        {mode === "split" && <ModalSplitMode />}
      </CardContent>
    </Card>
  );
}
