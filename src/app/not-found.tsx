import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

// Global 404 for any route outside the app's two pages.
export default async function NotFound() {
  const t = await getTranslations("Errors");

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-3 px-4 py-24 text-center">
      <p className="font-mono text-xs tracking-[0.25em] text-muted-foreground uppercase">
        {t("error404")}
      </p>
      <h1 className="text-2xl font-bold">{t("pageNotFound")}</h1>
      <Link
        href="/"
        className="mt-2 inline-flex items-center gap-1.5 text-sm underline-offset-4 hover:underline"
      >
        <ArrowLeftIcon className="size-4" />
        {t("goToList")}
      </Link>
    </main>
  );
}
