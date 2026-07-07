"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TYPE_NAMES, GENERATION_COUNT, type TypeName } from "@/lib/pokeapi/types";
import { typeHex } from "@/components/type-badge";
import { useApiLabels } from "@/components/locale-provider";

const ALL = "all";

type Props = {
  query: string;
  type: TypeName | null;
  generation: number | null;
  onQueryChange: (query: string) => void;
  onTypeChange: (type: TypeName | null) => void;
  onGenerationChange: (generation: number | null) => void;
  onClear: () => void;
  hasActiveFilters: boolean;
};

export function ListFilters(props: Props) {
  const labels = useApiLabels();
  const t = useTranslations("Filters");

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={props.query}
          onChange={(e) => props.onQueryChange(e.target.value)}
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchAria")}
          className="pl-8"
        />
      </div>

      <Select
        value={props.type ?? ALL}
        onValueChange={(value) => props.onTypeChange(value === ALL ? null : (value as TypeName))}
      >
        <SelectTrigger aria-label={t("filterTypeAria")} className="w-full sm:w-44">
          <SelectValue>
            {(value: string) => (value === ALL ? t("allTypes") : labels.types[value as TypeName])}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{t("allTypes")}</SelectItem>
          {TYPE_NAMES.map((type) => (
            <SelectItem key={type} value={type}>
              <span
                aria-hidden
                className="size-2.5 rounded-full"
                style={{ backgroundColor: typeHex(type) }}
              />
              {labels.types[type]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={props.generation ? String(props.generation) : ALL}
        onValueChange={(value) =>
          props.onGenerationChange(value === ALL ? null : Number(value))
        }
      >
        <SelectTrigger aria-label={t("filterGenerationAria")} className="w-full sm:w-48">
          <SelectValue>
            {(value: string) =>
              value === ALL ? t("allGenerations") : labels.generations[Number(value)]
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{t("allGenerations")}</SelectItem>
          {Array.from({ length: GENERATION_COUNT }, (_, i) => i + 1).map((gen) => (
            <SelectItem key={gen} value={String(gen)}>
              {labels.generations[gen]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {props.hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={props.onClear}>
          <XIcon />
          {t("clear")}
        </Button>
      )}
    </div>
  );
}
