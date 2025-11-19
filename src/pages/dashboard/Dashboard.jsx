// import PDFUploader from "@/components/general/PDFUploader";

// export default function DashboardPage() {
//   return (
//     <div className="flex justify-center">
//       <PDFUploader />
//     </div>
//   );
// }

import PDFUploader from "@/components/general/PDFUploader";
import PDFMapper from "@/components/general/PDFMapper";

export default function DashboardPage() {
  return (
    <div>
      <PDFUploader />
      <PDFMapper />
    </div>
  );
}
