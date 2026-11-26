import { PrintView } from "@/components/report/PrintView";

export default async function PrintReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PrintView reportId={id} />;
}
