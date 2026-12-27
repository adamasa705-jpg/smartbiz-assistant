import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, View } from "react-native";

import { EmptyNote, ListRow, MenuField, ScreenTitle, Separator, useTabInsets } from "@/components/app/ui";
import { BarChart } from "@/components/charts";
import { TabActionFab } from "@/components/tab-action";
import { Button } from "@/components/ui/Button";
import { useT, useTabAction } from "@/lib/language";
import { CURRENCY_LABEL } from "@/lib/config";
import { readable } from "@/lib/layout";
import { amountText, compactMoney, monthSeries, shortDate } from "@/lib/ledger";
import { useData } from "@/lib/store";

export default function Expenses() {
  const tr = useT();
  const data = useData();
  const pad = useTabInsets();
  const now = useMemo(() => new Date(), []);
  const [category, setCategory] = useState<string | null>(null);
  const series = monthSeries(data, 6, now);
  const list = [...data.expenses]
    .filter((e) => !category || e.category === category)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const top = series[series.length - 1];

  return (
    <View className="flex-1 bg-background">
      <FlatList
        contentInsetAdjustmentBehavior="automatic"
        className="flex-1"
        contentContainerStyle={[readable, pad]}
        data={list}
        keyExtractor={(e) => e.id}
        ItemSeparatorComponent={Separator}
        ListHeaderComponentStyle={{ zIndex: 10 }}
        ListHeaderComponent={
          <View className="gap-inset pb-stack">
            <ScreenTitle>{tr("Expenses")}</ScreenTitle>
            {data.expenses.length > 0 ? (
              <View className="px-margin">
                <BarChart
                  data={series.map((m) => ({ x: m.long, y: m.expenses, tick: m.label }))}
                  unit={CURRENCY_LABEL}
                  label={tr("Spent this month")}
                  selectedLabel={tr("Spent")}
                  value={top?.expenses ?? 0}
                  period={top?.long}
                  format={amountText}
                  formatTick={compactMoney}
                  summary={tr("What your business spent in each of the last six months.")}
                  accessibilityLabel={tr("Expenses in each of the last six months")}
                />
              </View>
            ) : null}
            <View className="px-margin">
              <MenuField
                label={tr("History")}
                value={tr(category ?? "All categories")}
                actions={[{ label: tr("All categories"), onPress: () => setCategory(null) }, ...data.categories.map((name) => ({ label: tr(name), onPress: () => setCategory(name) }))]}
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          data.expenses.length === 0 ? (
            <View className="gap-item px-margin py-group">
              <EmptyNote text={tr("Record what your business spends, such as rent, software or travel, and see where the money goes.")} />
              <Button onPress={() => router.push("/expense/edit")}>{tr("Record your first expense")}</Button>
            </View>
          ) : (
            <EmptyNote text={tr("Nothing recorded in this category yet.")} />
          )
        }
        renderItem={({ item: e }) => (
          <ListRow
            title={e.description || tr(e.category)}
            subtitle={`${tr(e.category)}, ${shortDate(e.date)}`}
            value={amountText(e.amount)}
            onPress={() => router.push(`/expense/edit?id=${e.id}`)}
          />
        )}
      />
      <TabActionFab action={useTabAction()} />
    </View>
  );
}
