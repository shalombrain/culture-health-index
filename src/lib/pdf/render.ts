import "server-only";
import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import type { Result } from "@/lib/scoring";
import { SoloReport } from "./solo";

export async function renderSoloPdf(result: Result, company: string | null): Promise<Buffer> {
  return renderToBuffer(createElement(SoloReport, { result, company, date: new Date() }) as never);
}

export async function renderTeamPdf(data: import("./team").TeamReportData): Promise<Buffer> {
  const { TeamReport } = await import("./team");
  return renderToBuffer(createElement(TeamReport, data) as never);
}
