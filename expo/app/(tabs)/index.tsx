import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { IconDisc, ListRow, ScreenTitle, SectionTitle, Separator, useTabInsets } from "@/components/app/ui";
import { BarChart } from "@/components/charts";
import { SegmentedControl } from "@/components/native";
import { TabActionFab } from "@/components/tab-action";
import { Button } from "@/components/ui/Button";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { useT, useTabAction } from "@/lib/language";
import { CURRENCY_LABEL } from "@/lib/config";
import { locale } from "@/lib/i18n";
import { readable } from "@/lib/layout";
import { amountText, compactMoney, money, monthSeries, outstanding, periodStart, periodSums, shortDate, transactions, type Period } from "@/lib/ledger";
import { actions, today, useData } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const PERIODS: { label: string; value: Period }[] = [
  { label: "This month", value: "month" },
  { label: "This year", value: "year" },
  { label: "All time", value: "all" },
];

export default function Overview() {
  const tr = useT();
  const data = useData();
  const c = useThemeColors();
  const pad = useTabInsets();
  const toast = useToast();
  const now = useMemo(() => new Date(), []);
  const [period, setPeriod] = useState<Period>("month");

  const sums = periodSums(data, periodStart(period, now));
  const owed = outstanding(data, today());
  const series = monthSeries(data, 6, now);
  const recent = transactions(data).slice(0, 5);
  const best = series.reduce((a, b) => (b.revenue > a.revenue ? b : a), series[0]);
  const average = series.reduce((s, m) => s + m.revenue, 0) / series.length;

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" className="flex-1" contentContainerStyle={[readable, pad]}>
        <ScreenTitle note={now.toLocaleDateString(locale(), { weekday: "long", month: "long", day: "numeric" })}>{tr("Overview")}</ScreenTitle>

        <View className="mt-inset px-margin">
          <SegmentedControl options={PERIODS.map((x) => ({ ...x, label: tr(x.label) }))} value={period} onChange={setPeriod} />
        </View>

        <View className="mt-group px-margin">
          <Text className="text-[15px] font-medium text-muted-foreground">{tr("Net profit")}</Text>
          <RollingNumber
            value={sums.profit}
            format={amountText}
            unit={CURRENCY_LABEL}
            size={44}
            weight="bold"
            color={sums.profit < 0 ? c.destructive : c.foreground}
            accessibilityLabel={tr("Net profit {amount}", { amount: money(sums.profit) })}
          />
          <View className="mt-inset flex-row gap-inset">
            <Measure label={tr("Revenue")} symbol="arrow.down" tone={c.positive} value={sums.revenue} />
            <Measure label={tr("Expenses")} symbol="arrow.up" tone={c.mutedForeground} value={sums.expenses} />
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={tr("Outstanding invoices, {amount}. Open invoices.", { amount: money(owed.total) })}
          onPress={() => router.push("/invoices")}
          className="mx-margin mt-group rounded-hero bg-primary p-margin active:opacity-90"
          style={{ boxShadow: `0 12px 24px ${c.primary}3d` }}
        >
          <View className="flex-row items-center justify-between">
            <Text className="flex-1 text-[15px] font-medium text-primary-foreground/80">{tr("Outstanding invoices")}</Text>
            <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.primaryForeground} />
          </View>
          <View className="mt-inline flex-row items-baseline gap-stack">
            <Text className="text-[34px] font-bold text-primary-foreground" style={{ lineHeight: 41, letterSpacing: -0.6, fontVariant: ["tabular-nums"] }}>
              {amountText(owed.total)}
            </Text>
            <Text className="text-[15px] font-semibold text-primary-foreground/80">{CURRENCY_LABEL}</Text>
          </View>
          <View className="mt-item flex-row gap-stack">
            <Pill text={owed.count === 0 ? tr("Nothing to collect") : tr("{n} to collect", { n: owed.count })} />
            {owed.overdue > 0 ? <Pill text={tr("{n} overdue", { n: owed.overdue })} /> : null}
          </View>
        </Pressable>

        <View className="mt-group">
          <SectionTitle>{tr("Money received")}</SectionTitle>
          <View className="px-margin">
            <BarChart
              data={series.map((m) => ({ x: m.long, y: m.revenue, tick: m.label }))}
              unit={CURRENCY_LABEL}
              label={tr("Monthly average")}
              selectedLabel={tr("Received")}
              value={Math.round(average)}
              period={tr("Last 6 months")}
              format={amountText}
              formatTick={compactMoney}
              accessibilityLabel={tr("Money received in each of the last six months")}
              summary={best && best.revenue > 0 ? tr("Your best month was {month}.", { month: best.long }) : tr("Payments you record will show here month by month.")}
            />
          </View>
        </View>

        <View className="mt-group">
          <SectionTitle action={{ label: tr("See all"), onPress: () => router.push("/transactions") }}>{tr("Recent")}</SectionTitle>
          {recent.length === 0 ? (
            <Text className="px-margin py-inset text-[15px] text-muted-foreground">{tr("Payments and expenses will show here as you record them.")}</Text>
          ) : (
            recent.map((t, i) => (
              <View key={t.id}>
                {i ? <Separator /> : null}
                <ListRow
                  leading={<IconDisc symbol={t.kind === "in" ? "arrow.down" : "arrow.up"} tone={t.kind === "in" ? c.positive : c.mutedForeground} />}
                  title={tr(t.title)}
                  subtitle={`${tr(t.category)}, ${shortDate(t.date)}`}
                  value={`${t.kind === "in" ? "+" : "-"}${amountText(t.amount)}`}
                  valueColor={t.kind === "in" ? c.positive : c.foreground}
                  onPress={() => (t.invoiceId ? router.push(`/invoice/${t.invoiceId}`) : router.push(`/expense/edit?id=${t.expenseId}`))}
                />
              </View>
            ))
          )}
        </View>
      </ScrollView>
      <TabActionFab action={useTabAction()} />
    </View>
  );
}

function Measure({ label, value, symbol, tone }: { label: string; value: number; symbol: "arrow.down" | "arrow.up"; tone: string }) {
  return (
    <View className="flex-1 gap-0.5">
      <View className="flex-row items-center gap-inline">
        <SymbolView {...symbolProps(symbol)} size={14} tintColor={tone} />
        <Text className="text-[13px] font-medium text-muted-foreground">{label}</Text>
      </View>
      <Text className="text-[22px] font-semibold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
        {amountText(value)}
      </Text>
    </View>
  );
}

function Pill({ text }: { text: string }) {
  return (
    <View className="rounded-full bg-primary-foreground/15 px-item py-inline">
      <Text className="text-[13px] font-semibold text-primary-foreground">{text}</Text>
    </View>
  );
}
