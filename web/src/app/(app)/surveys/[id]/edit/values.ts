import { devicesOf } from "@/config/options";
import { controlsOf, type ConfigValues } from "@/config/survey-config";
import type { surveys } from "@/db";
import { toDateInput } from "@/lib/utils";

/** a saved survey as configuration form values (shared by the page and the save action) */
export function valuesOf(s: typeof surveys.$inferSelect): ConfigValues {
  return {
    ...controlsOf(s.configSettings),
    externalRef: s.externalRef ?? "", name: s.name, projectId: String(s.projectId), country: s.country, language: s.language,
    startDate: s.startDate ? toDateInput(s.startDate) : "", endDate: s.endDate ? toDateInput(s.endDate) : "",
    surveyUrl: s.surveyUrl ?? "", testUrl: s.testUrl ?? "",
    params: (s.entryParams ?? "").split("&").filter(Boolean).map((p) => {
      const i = p.indexOf("=");
      return i < 0 ? [p, ""] : [p.slice(0, i), p.slice(i + 1)];
    }),
    cpi: Number(s.cpi).toFixed(2), currency: s.currency, loi: String(s.loi), ir: String(s.ir), requiredCompletes: String(s.requiredCompletes),
    devices: devicesOf(s.device), targetAudience: s.targetAudience ?? "",
  };
}
