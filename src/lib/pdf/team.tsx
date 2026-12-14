import { Document, Link, Page, Text, View } from "@react-pdf/renderer";
import { assessment } from "@/config/assessment";
import { PILLAR_IDS, type PillarId } from "@/lib/config/types";
import { filledPillarBlock, pillarName, withCompany } from "@/lib/content";
import { formatPercent, type QuestionSpread, type Result } from "@/lib/scoring";
import type { CommentGroup } from "@/lib/survey-view";
import { C, SANS_BOLD, SERIF, base } from "./theme";
import { Bar, Condition, Footer, Scale } from "./parts";

export interface TeamReportData {
  company: string;
  round: number;
  closedAt: Date;
  teamSize: number;
  result: Result;
  spread: QuestionSpread[];
  comments: CommentGroup[];
}

const pct = (n: number, d: number) => (d ? formatPercent((n * 100) / d) : "0%");

function PageHead({ title, eyebrow }: { title: string; eyebrow: string }) {
  return (
    <View style={{ marginBottom: 22 }}>
      <Text style={base.eyebrow}>{eyebrow}</Text>
      <Text style={{ ...base.h1, fontSize: 30, marginTop: 6 }}>{title}</Text>
    </View>
  );
}

function ContentPage({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <Page size="A4" style={dark ? { ...base.page, ...base.dark } : base.page}>
      {children}
      <Footer page />
    </Page>
  );
}

export function TeamReport(d: TeamReportData) {
  const { result, company } = d;
  const a = result.archetype;
  const { brand, pillars } = assessment;
  const month = d.closedAt.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const participation = pct(result.respondents, d.teamSize);

  const contents = [
    ["The four pillars", 3],
    ["Executive summary", 4],
    ["Result snapshot", 5],
    ...PILLAR_IDS.map((p, i) => [pillarName(assessment, p), 6 + i] as const),
    ["Next steps", 10],
    ["Comments", 11],
  ] as const;

  return (
    <Document title={`${brand.productName} Report — ${company}`} author={brand.preparedBy}>
      {/* 1 · Cover */}
      <Page size="A4" style={{ ...base.page, ...base.dark, padding: 56, justifyContent: "space-between" }}>
        <Text style={{ fontFamily: SERIF, fontSize: 14 }}>{brand.productName}</Text>
        <View>
          <Text style={{ fontSize: 8, letterSpacing: 1.6, color: "#9B958C" }}>
            CONFIDENTIAL · FOR EXECUTIVE AND BOARD REVIEW
          </Text>
          <Text style={{ fontFamily: SERIF, fontSize: 50, lineHeight: 1.04, marginTop: 14 }}>
            Culture Health{"\n"}Index Report
          </Text>
          <Text style={{ fontSize: 12, marginTop: 24, color: "#D8D2C8" }}>Prepared for {company}</Text>
          <Text style={{ fontSize: 10, marginTop: 4, color: "#9B958C" }}>
            Round {d.round} · {month}
          </Text>
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ fontSize: 9, color: "#9B958C" }}>Prepared by {brand.preparedBy}</Text>
          <Text style={{ fontSize: 9, color: "#9B958C" }}>1</Text>
        </View>
      </Page>

      {/* 2 · Contents */}
      <ContentPage>
        <PageHead eyebrow="Contents" title="What's inside" />
        {contents.map(([label, page]) => (
          <View
            key={label}
            style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 9, borderBottomWidth: 0.5, borderBottomColor: C.line }}
          >
            <Text style={{ fontFamily: SERIF, fontSize: 14 }}>{label}</Text>
            <Text style={{ fontSize: 10, color: C.muted }}>{page}</Text>
          </View>
        ))}
        <Text style={{ ...base.body, marginTop: 24 }}>
          This report is based on {result.respondents} anonymous responses from a team of {d.teamSize} (
          {participation} participation). Individual answers are never shown; every number is a total.
        </Text>
      </ContentPage>

      {/* 3 · The pillars */}
      <ContentPage>
        <PageHead eyebrow="The framework" title="The four pillars" />
        <Text style={{ ...base.body, marginBottom: 18 }}>
          Culture can be broken down. Twelve questions, three for each pillar, describe everyday
          behaviour. Each answer is worth 1 to 5 points and is either healthy or not.
        </Text>
        {pillars.map((p, i) => (
          <View key={p.id} style={{ flexDirection: "row", gap: 16, paddingVertical: 14, borderTopWidth: 0.5, borderTopColor: C.line }}>
            <Text style={{ fontFamily: SERIF, fontSize: 22, color: C.muted, width: 30 }}>{i + 1}</Text>
            <View style={{ flex: 1 }}>
              <Text style={base.h3}>{p.name}</Text>
              <Text style={{ ...base.body, marginTop: 4 }}>{withCompany(p.measures.employee, company)}</Text>
            </View>
          </View>
        ))}
        <View style={{ marginTop: 18 }}>
          <Text style={{ fontSize: 9, fontFamily: SANS_BOLD }}>Conditions</Text>
          <View style={{ flexDirection: "row", gap: 14, marginTop: 6 }}>
            {[...assessment.bands].map((b, i, arr) => (
              <View key={b.condition} style={{ flexDirection: "row", gap: 4, alignItems: "center" }}>
                <Condition condition={b.condition} />
                <Text style={{ fontSize: 8, color: C.muted }}>
                  {i === 0 ? `${b.min}%+` : i === arr.length - 1 ? `under ${arr[i - 1].min}%` : `${b.min}–${arr[i - 1].min - 1}%`}
                </Text>
              </View>
            ))}
          </View>
          <Text style={{ ...base.small, marginTop: 6 }}>
            A pillar counts as High at {assessment.highThreshold}% or more. The four High/Low results decide the archetype.
          </Text>
        </View>
      </ContentPage>

      {/* 4 · Executive summary */}
      <ContentPage>
        <PageHead eyebrow="Executive summary" title={a.name} />
        <Text style={{ fontSize: 12, lineHeight: 1.5 }}>{a.summary}</Text>
        <Text style={{ ...base.body, marginTop: 10 }}>{a.description}</Text>

        <View style={{ ...base.dark, borderRadius: 12, padding: 20, marginTop: 20 }}>
          <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-end" }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 8, color: "#9B958C", marginBottom: 8 }}>
                {a.rank} of 10 on the healthy-to-toxic scale
              </Text>
              <Scale rank={a.rank} dark />
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={{ fontSize: 8, color: "#9B958C" }}>Overall score</Text>
              <Text style={{ fontFamily: SERIF, fontSize: 30 }}>{formatPercent(result.percent)}</Text>
              <Condition condition={result.condition} dark />
            </View>
          </View>
          <Text style={{ fontSize: 8, color: "#9B958C", marginTop: 14 }}>
            Why this archetype · profile (Trust · Clarity · Voice · Commitment):{" "}
            {PILLAR_IDS.map((p) => result.pillars[p].level).join(" · ")}
            {!result.directMatch ? " — closest match" : ""}
          </Text>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
          {PILLAR_IDS.map((p) => {
            const r = result.pillars[p];
            return (
              <View key={p} style={{ width: "48.6%", backgroundColor: "#FAF8F4", borderRadius: 10, padding: 12, borderWidth: 0.5, borderColor: C.line }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={base.h3}>{pillarName(assessment, p)}</Text>
                  <Condition condition={r.condition} />
                </View>
                <Text style={{ fontFamily: SERIF, fontSize: 22, marginTop: 6 }}>{formatPercent(r.percent)}</Text>
                <View style={{ marginTop: 4 }}>
                  <Bar percent={r.percent} condition={r.condition} />
                </View>
                <Text style={{ ...base.small, marginTop: 5 }}>
                  {r.highPeople} of {result.respondents} people scored High
                </Text>
              </View>
            );
          })}
        </View>
      </ContentPage>

      {/* 5 · Result snapshot */}
      <ContentPage>
        <PageHead eyebrow="Result snapshot" title="The numbers" />
        <View style={{ flexDirection: "row", gap: 10 }}>
          {[
            ["Participation", `${result.respondents} of ${d.teamSize}`, participation],
            ["Points earned", `${result.points} / ${result.possible}`, formatPercent(result.percent)],
            ["Archetype", a.name, `${a.rank} of 10`],
          ].map(([k, v, s]) => (
            <View key={k} style={{ flex: 1, backgroundColor: C.paper2, borderRadius: 10, padding: 12 }}>
              <Text style={base.small}>{k}</Text>
              <Text style={{ fontFamily: SERIF, fontSize: 17, marginTop: 4 }}>{v}</Text>
              <Text style={{ ...base.small, marginTop: 2 }}>{s}</Text>
            </View>
          ))}
        </View>

        <View style={{ marginTop: 22 }}>
          <View style={{ flexDirection: "row", paddingBottom: 6, borderBottomWidth: 0.5, borderBottomColor: C.line }}>
            {["Pillar", "Points", "Score", "Healthy answers", "People High", "Condition"].map((h, i) => (
              <Text key={h} style={{ fontSize: 7.5, color: C.muted, width: i === 0 ? "26%" : "14.8%" }}>{h}</Text>
            ))}
          </View>
          {PILLAR_IDS.map((p) => {
            const r = result.pillars[p];
            return (
              <View key={p} style={{ paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: C.line }}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Text style={{ fontFamily: SERIF, fontSize: 12, width: "26%" }}>{pillarName(assessment, p)}</Text>
                  <Text style={{ fontSize: 9, width: "14.8%" }}>{r.points} / {r.possible}</Text>
                  <Text style={{ fontSize: 9, width: "14.8%" }}>{formatPercent(r.percent)}</Text>
                  <Text style={{ fontSize: 9, width: "14.8%" }}>{r.healthy} of {r.totalAnswers}</Text>
                  <Text style={{ fontSize: 9, width: "14.8%" }}>{r.highPeople} of {result.respondents}</Text>
                  <View style={{ width: "14.8%" }}>
                    <Condition condition={r.condition} />
                  </View>
                </View>
                <View style={{ marginTop: 6 }}>
                  <Bar percent={r.percent} condition={r.condition} height={4} />
                </View>
              </View>
            );
          })}
        </View>
        <Text style={{ ...base.small, marginTop: 14, lineHeight: 1.5 }}>
          Score = points earned ÷ points possible (respondents × 3 questions × 5). Healthy answers count
          every answer marked healthy. People High counts respondents whose own pillar score was{" "}
          {assessment.highThreshold}% or more.
        </Text>
      </ContentPage>

      {/* 6–9 · One page per pillar */}
      {PILLAR_IDS.map((p) => (
        <PillarPage key={p} pillar={p} data={d} />
      ))}

      {/* 10 · Next steps */}
      <ContentPage>
        <PageHead eyebrow="Next steps" title="Where to go from here" />
        <Text style={base.body}>
          This is a reading, not a verdict. {company} sits at {a.rank} of 10 today; every pillar can
          move once leadership decides to act. Start with the steps below, share the headline result
          with your team, and run another round in three months to see what changed.
        </Text>
        <View style={{ marginTop: 18 }}>
          {a.nextSteps.map((s, i) => (
            <View key={i} style={{ flexDirection: "row", gap: 14, paddingVertical: 10, borderTopWidth: 0.5, borderTopColor: C.line }}>
              <Text style={{ fontFamily: SERIF, fontSize: 20, color: C.muted, width: 20 }}>{i + 1}</Text>
              <Text style={{ fontSize: 11.5, lineHeight: 1.45, flex: 1, paddingTop: 3 }}>{s}</Text>
            </View>
          ))}
        </View>
        <View style={{ ...base.dark, borderRadius: 12, padding: 22, marginTop: 24 }}>
          <Text style={{ fontFamily: SERIF, fontSize: 20 }}>Book a {brand.deepDiveName}</Text>
          <Text style={{ fontSize: 10, lineHeight: 1.5, color: "#D8D2C8", marginTop: 6 }}>
            A 45-minute session with {brand.preparedBy} to walk through this report, agree the first
            priority and plan the next 90 days.
          </Text>
          <Link src={brand.bookingUrl} style={{ fontSize: 10, color: C.paper, marginTop: 10 }}>
            {brand.bookingUrl}
          </Link>
        </View>
      </ContentPage>

      {/* 11 · Comments */}
      <ContentPage>
        <PageHead eyebrow="In their words" title="Comments" />
        <Text style={{ ...base.body, marginBottom: 14 }}>
          Optional comments from {result.respondents} respondents, unattributed and grouped by
          question. Read them as signals, not statistics.
        </Text>
        {d.comments.length === 0 ? (
          <Text style={base.body}>No comments were left in this round.</Text>
        ) : (
          d.comments.map((g) => (
            <View key={g.questionId} style={{ marginBottom: 14 }} wrap={false}>
              <Text style={{ fontSize: 9.5, fontFamily: SANS_BOLD }}>
                {g.questionId} · {g.prompt}
              </Text>
              {g.comments.map((c, i) => (
                <Text key={i} style={{ ...base.body, fontSize: 9.5, marginTop: 4, paddingLeft: 10, borderLeftWidth: 1, borderLeftColor: C.line }}>
                  &ldquo;{c}&rdquo;
                </Text>
              ))}
            </View>
          ))
        )}
      </ContentPage>

      {/* Back cover */}
      <Page size="A4" style={{ ...base.page, ...base.dark, padding: 56, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ fontFamily: SERIF, fontSize: 26, textAlign: "center", lineHeight: 1.2 }}>{brand.tagline}</Text>
        <Text style={{ fontSize: 10, color: "#9B958C", marginTop: 24 }}>{brand.footer}</Text>
        <Text style={{ fontSize: 10, color: "#9B958C", marginTop: 4 }}>{brand.contactEmail}</Text>
        <Text style={{ fontSize: 8, color: "#6E6A64", marginTop: 4 }}>{brand.credit}</Text>
      </Page>
    </Document>
  );
}

function PillarPage({ pillar, data }: { pillar: PillarId; data: TeamReportData }) {
  const { result, company, spread } = data;
  const r = result.pillars[pillar];
  const block = filledPillarBlock(assessment, result, pillar, company);
  const questions = assessment.questions.filter((q) => q.pillar === pillar);

  return (
    <ContentPage>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 18 }}>
        <View>
          <Text style={base.eyebrow}>Pillar</Text>
          <Text style={{ ...base.h1, fontSize: 30, marginTop: 6 }}>{pillarName(assessment, pillar)}</Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={{ fontFamily: SERIF, fontSize: 30 }}>{formatPercent(r.percent)}</Text>
          <Condition condition={r.condition} />
        </View>
      </View>
      <Bar percent={r.percent} condition={r.condition} height={6} />
      <Text style={{ ...base.small, marginTop: 6 }}>
        {r.healthy} of {r.totalAnswers} answers healthy · {r.highPeople} of {result.respondents} people scored High · {r.points} of {r.possible} points
      </Text>

      <Text style={{ fontSize: 12, lineHeight: 1.5, marginTop: 18 }}>{block.diagnosis}</Text>

      <View style={{ flexDirection: "row", gap: 14, marginTop: 14 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 9, fontFamily: SANS_BOLD }}>Probable cause</Text>
          <Text style={{ ...base.body, marginTop: 3 }}>{block.cause}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 9, fontFamily: SANS_BOLD }}>Impact on the organisation</Text>
          <Text style={{ ...base.body, marginTop: 3 }}>{block.impact}</Text>
        </View>
      </View>

      {/* Healthy vs not, per question */}
      <Text style={{ fontSize: 9, fontFamily: SANS_BOLD, marginTop: 20 }}>Healthy versus not, by question</Text>
      {questions.map((q) => {
        const s = spread.find((x) => x.questionId === q.id)!;
        const healthyPct = s.total ? (s.healthy / s.total) * 100 : 0;
        return (
          <View key={q.id} style={{ marginTop: 9 }} wrap={false}>
            <Text style={{ fontSize: 8.5, lineHeight: 1.4, color: C.ink2 }}>
              {q.id} · {withCompany(q.prompt.employee, company)}
            </Text>
            <View style={{ flexDirection: "row", height: 8, marginTop: 3, borderRadius: 4, overflow: "hidden", backgroundColor: C.line }}>
              <View style={{ width: `${healthyPct}%`, backgroundColor: "#2F7D5B" }} />
              <View style={{ width: `${100 - healthyPct}%`, backgroundColor: "#C9877F" }} />
            </View>
            <Text style={{ fontSize: 7.5, color: C.muted, marginTop: 2 }}>
              {s.healthy} healthy · {s.total - s.healthy} not healthy
            </Text>
          </View>
        );
      })}

      <View style={{ backgroundColor: C.paper2, borderRadius: 10, padding: 14, marginTop: 18 }}>
        <Text style={{ fontSize: 9, fontFamily: SANS_BOLD }}>Recommendations</Text>
        {block.recommendations.map((rec, i) => (
          <View key={i} style={{ flexDirection: "row", gap: 8, marginTop: 6 }}>
            <Text style={{ fontFamily: SERIF, fontSize: 12, color: C.muted }}>{i + 1}</Text>
            <Text style={{ ...base.body, flex: 1 }}>{rec}</Text>
          </View>
        ))}
      </View>
    </ContentPage>
  );
}
