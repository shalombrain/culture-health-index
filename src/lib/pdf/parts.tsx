import { Text, View } from "@react-pdf/renderer";
import { assessment } from "@/config/assessment";
import { C, SANS_BOLD, conditionColor } from "./theme";

/** Condition dot + word. */
export function Condition({ condition, dark }: { condition: string; dark?: boolean }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: conditionColor(condition) }} />
      <Text style={{ fontSize: 8, fontFamily: SANS_BOLD, color: dark ? C.paper : C.ink }}>{condition}</Text>
    </View>
  );
}

/** Ten segments, current rank highlighted. */
export function Scale({ rank, dark }: { rank: number; dark?: boolean }) {
  return (
    <View>
      <View style={{ flexDirection: "row", gap: 3 }}>
        {Array.from({ length: 10 }, (_, i) => (
          <View
            key={i}
            style={{
              flex: 1,
              height: 5,
              borderRadius: 3,
              backgroundColor:
                i + 1 === rank ? (dark ? C.paper : C.ink) : dark ? "#45423D" : C.line,
            }}
          />
        ))}
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 4 }}>
        <Text style={{ fontSize: 7, color: dark ? "#9B958C" : C.muted }}>1 · Healthiest</Text>
        <Text style={{ fontSize: 7, color: dark ? "#9B958C" : C.muted }}>10 · Most toxic</Text>
      </View>
    </View>
  );
}

/** Horizontal percentage bar. */
export function Bar({ percent, condition, height = 5 }: { percent: number; condition: string; height?: number }) {
  return (
    <View style={{ height, backgroundColor: C.line, borderRadius: height / 2 }}>
      <View
        style={{
          width: `${Math.max(0, Math.min(100, percent))}%`,
          height,
          borderRadius: height / 2,
          backgroundColor: conditionColor(condition),
        }}
      />
    </View>
  );
}

export function Footer({ page }: { page?: boolean }) {
  return (
    <View fixed style={{ position: "absolute", bottom: 22, left: 40, right: 40, flexDirection: "row", justifyContent: "space-between" }}>
      <Text style={{ fontSize: 7.5, color: C.muted }}>{assessment.brand.footer}</Text>
      {page && (
        <Text
          style={{ fontSize: 7.5, color: C.muted }}
          render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`}
        />
      )}
    </View>
  );
}
