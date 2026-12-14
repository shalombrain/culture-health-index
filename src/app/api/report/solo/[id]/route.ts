import { store } from "@/lib/db";
import { renderSoloPdf } from "@/lib/pdf/render";
import { scoreStored, UUID_RE } from "@/lib/results";

/** Solo PDF, only after the email gate has been passed for this result. */
export async function GET(_req: Request, ctx: RouteContext<"/api/report/solo/[id]">) {
  const { id } = await ctx.params;
  if (!UUID_RE.test(id)) return new Response("Not found", { status: 404 });
  const response = await store.getResponse(id);
  if (!response) return new Response("Not found", { status: 404 });
  if (!(await store.hasEmailCapture(id))) return new Response("Email required", { status: 403 });

  const result = scoreStored([response]);
  if (!result) return new Response("Result unavailable", { status: 410 });
  const pdf = await renderSoloPdf(result, response.company);
  const slug = result.archetype.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="culture-health-index-${slug}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
