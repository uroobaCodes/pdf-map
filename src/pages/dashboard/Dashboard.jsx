import PDFUploader from "@/components/general/PDFUploader";
import PDFMapper from "@/components/general/PDFMapper";
import MappingModal from "@/components/general/MappingModal";

export default function DashboardPage() {
  return (
    <div className="flex gap-6 p-6">
      <div className="flex-1">
        <PDFUploader />
        <PDFMapper /> {/* handles click listeners */}
      </div>
      <div className="w-96">
        <MappingModal /> {/* permanent panel on right */}
      </div>
    </div>
  );
}
