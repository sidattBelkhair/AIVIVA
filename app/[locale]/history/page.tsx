import { setRequestLocale } from "next-intl/server";
import { HistoryList } from "@/components/HistoryList";

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  setRequestLocale((await params).locale);
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:py-10">
      <HistoryList />
    </div>
  );
}
