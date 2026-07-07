import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

// Shown when the id does not match any Pokémon.
export default async function NotFound() {
  const t = await getTranslations("Errors");
  const tDetail = await getTranslations("Detail");

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-3 px-4 py-24 text-center">
      <p className="font-mono text-xs tracking-[0.25em] text-muted-foreground uppercase">
        {t("notFoundEyebrow")}
      </p>
      <h1 className="text-2xl font-bold">{t("notFoundTitle")}</h1>
      <p className="max-w-sm text-sm text-muted-foreground">{t("notFoundBody")}</p>
      <Link
        href="/"
        className="mt-2 inline-flex items-center gap-1.5 text-sm underline-offset-4 hover:underline"
      >
        <ArrowLeftIcon className="size-4" />
        {tDetail("backToList")}
      </Link>
    </main>
  );
}
