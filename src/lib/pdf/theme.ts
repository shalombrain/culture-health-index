import { Font, StyleSheet } from "@react-pdf/renderer";

// Never split words across lines with hyphens.
Font.registerHyphenationCallback((word) => [word]);
import { assessment } from "@/config/assessment";

export const C = {
  paper: "#F4F0EA",
  paper2: "#EBE5DC",
  ink: "#1F1D1A",
  ink2: "#3A3631",
  muted: "#7A736A",
  line: "#D9D1C5",
  night: "#1C1B19",
};

export const SERIF = "Times-Roman";
export const SANS = "Helvetica";
export const SANS_BOLD = "Helvetica-Bold";

export function conditionColor(condition: string) {
  return assessment.bands.find((b) => b.condition === condition)?.color ?? C.muted;
}

export const base = StyleSheet.create({
  page: { backgroundColor: C.paper, color: C.ink, fontFamily: SANS, fontSize: 10, padding: 40 },
  dark: { backgroundColor: C.night, color: C.paper },
  eyebrow: { fontSize: 7.5, letterSpacing: 1.4, textTransform: "uppercase", color: C.muted },
  h1: { fontFamily: SERIF, fontSize: 34, lineHeight: 1.08 },
  h2: { fontFamily: SERIF, fontSize: 22, lineHeight: 1.15 },
  h3: { fontFamily: SERIF, fontSize: 15 },
  body: { fontSize: 10, lineHeight: 1.5, color: C.ink2 },
  small: { fontSize: 8, color: C.muted },
  footer: {
    position: "absolute",
    bottom: 22,
    left: 40,
    right: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7.5,
    color: C.muted,
  },
});
