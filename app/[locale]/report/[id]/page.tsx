import { setRequestLocale } from "next-intl/server";
import { ReportLoader } from "@/components/ReportView";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:py-10">
      <ReportLoader id={id} />
    </div>
  );
}
