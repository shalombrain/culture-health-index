import { Document, Link, Page, Text, View } from "@react-pdf/renderer";
import { assessment } from "@/config/assessment";
import { PILLAR_IDS } from "@/lib/config/types";
import { filledPillarBlock, healthyLine, pillarName } from "@/lib/content";
import { formatPercent, type Result } from "@/lib/scoring";
import { C, SANS_BOLD, SERIF, base } from "./theme";
import { Bar, Condition, Footer, Scale } from "./parts";

export function SoloReport({ result, company, date }: { result: Result; company: string | null; date: Date }) {
  const a = result.archetype;
  const { brand } = assessment;
  const month = date.toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  return (
    <Document title={`${brand.productName} — ${a.name}`} author={brand.preparedBy}>
      <Page size="A4" style={base.page}>
        {/* Header */}
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ fontFamily: SERIF, fontSize: 12 }}>{brand.productName}</Text>
          <Text style={base.small}>
            {company ? `${company} · ` : ""}
            {month}
          </Text>
        </View>

        {/* Archetype */}
        <View style={{ ...base.dark, borderRadius: 12, padding: 24, marginTop: 16 }}>
          <Text style={{ fontSize: 8, color: "#9B958C" }}>Culture archetype · {a.rank} of 10</Text>
          <Text style={{ fontFamily: SERIF, fontSize: 32, marginTop: 6 }}>{a.name}</Text>
          <Text style={{ fontSize: 10.5, lineHeight: 1.5, marginTop: 8, color: "#D8D2C8" }}>{a.summary}</Text>
          <View style={{ flexDirection: "row", gap: 24, marginTop: 18, alignItems: "flex-end" }}>
            <View style={{ flex: 1 }}>
              <Scale rank={a.rank} dark />
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={{ fontSize: 8, color: "#9B958C" }}>Overall score</Text>
              <Text style={{ fontFamily: SERIF, fontSize: 30 }}>{formatPercent(result.percent)}</Text>
              <Condition condition={result.condition} dark />
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 6, marginTop: 14 }}>
            {PILLAR_IDS.map((p) => (
              <Text
                key={p}
                style={{
                  fontSize: 7.5,
                  paddingVertical: 3,
                  paddingHorizontal: 7,
                  borderRadius: 8,
                  backgroundColor: result.pillars[p].level === "High" ? C.paper : "#3A3733",
                  color: result.pillars[p].level === "High" ? C.ink : "#D8D2C8",
                }}
              >
                {pillarName(assessment, p)}: {result.pillars[p].level}
              </Text>
            ))}
          </View>
        </View>

        {/* Diagnosis */}
        <View style={{ marginTop: 16, flexDirection: "row", gap: 20 }}>
          <Text style={{ ...base.eyebrow, width: 70, paddingTop: 2 }}>The diagnosis</Text>
          <Text style={{ ...base.body, flex: 1 }}>{a.description}</Text>
        </View>

        {/* Pillar cards */}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
          {PILLAR_IDS.map((p) => {
            const r = result.pillars[p];
            const block = filledPillarBlock(assessment, result, p, company ?? "");
            return (
              <View
                key={p}
                style={{ width: "48.6%", backgroundColor: "#FAF8F4", borderRadius: 10, padding: 12, borderWidth: 0.5, borderColor: C.line }}
              >
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ fontFamily: SERIF, fontSize: 13 }}>{pillarName(assessment, p)}</Text>
                  <Condition condition={r.condition} />
                </View>
                <Text style={{ fontFamily: SERIF, fontSize: 22, marginTop: 6 }}>{formatPercent(r.percent)}</Text>
                <View style={{ marginTop: 4 }}>
                  <Bar percent={r.percent} condition={r.condition} />
                </View>
                <Text style={{ ...base.small, marginTop: 5 }}>{healthyLine(r)}</Text>
                <Text style={{ fontSize: 8, fontFamily: SANS_BOLD, marginTop: 8 }}>Try this</Text>
                <Text style={{ fontSize: 8.5, lineHeight: 1.45, color: C.ink2, marginTop: 2 }}>
                  {block.recommendations[0]}
                </Text>
              </View>
            );
          })}
        </View>

        {/* CTA */}
        <View style={{ marginTop: 14, backgroundColor: C.paper2, borderRadius: 10, padding: 16, flexDirection: "row", gap: 16, alignItems: "center" }}>
          <View style={{ flex: 1 }}>
            <Text style={base.h3}>Want to know what to do first?</Text>
            <Text style={{ ...base.body, fontSize: 9, marginTop: 3 }}>
              Book a 45-minute {brand.deepDiveName} with {brand.preparedBy} to turn this result into a
              90-day plan, or run the index with your whole team for free.
            </Text>
          </View>
          <Link src={brand.bookingUrl} style={{ fontSize: 9, fontFamily: SANS_BOLD, color: C.paper, backgroundColor: C.ink, paddingVertical: 7, paddingHorizontal: 12, borderRadius: 12, textDecoration: "none" }}>
            Book the Deep-Dive
          </Link>
        </View>

        <Footer />
      </Page>
    </Document>
  );
}
