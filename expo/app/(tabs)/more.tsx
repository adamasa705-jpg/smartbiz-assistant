import { router, type Href } from "expo-router";
import type { SFSymbol } from "expo-symbols";
import { useMemo } from "react";
import { ScrollView, View } from "react-native";

import { IconDisc, ListRow, ScreenTitle, Separator, useTabInsets } from "@/components/app/ui";
import { Meter } from "@/components/native";
import { TabActionFab } from "@/components/tab-action";
import { Text } from "@/components/ui/Text";
import { FREE_INVOICES_PER_MONTH } from "@/lib/config";
import { readable } from "@/lib/layout";
import { invoicesThisMonth } from "@/lib/ledger";
import { useData } from "@/lib/store";
import { tabAction } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function More() {
  const data = useData();
  const c = useThemeColors();
  const pad = useTabInsets();
  const now = useMemo(() => new Date(), []);
  const used = invoicesThisMonth(data.invoices, now);
  const pending = data.quotes.filter((q) => q.status === "pending").length;

  const places: { title: string; subtitle: string; symbol: SFSymbol; href: Href; value?: string }[] = [
    { title: "Customers", subtitle: "Names, contacts and what each one owes", symbol: "person.2", href: "/customers", value: String(data.customers.length) },
    { title: "Quotations", subtitle: pending ? `${pending} waiting for an answer` : "Offers you send before the work starts", symbol: "doc.on.doc", href: "/quotes", value: String(data.quotes.length) },
    { title: "Payments", subtitle: "Money received and balances still open", symbol: "banknote", href: "/payments", value: String(data.payments.length) },
    { title: "All transactions", subtitle: "Every payment and expense, searchable", symbol: "list.bullet", href: "/transactions" },
    { title: "Business details", subtitle: data.business.name, symbol: "storefront", href: "/business" },
    { title: "Account", subtitle: "Sign out or delete your account", symbol: "person.circle", href: "/account" },
  ];

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" className="flex-1" contentContainerStyle={[readable, pad]}>
        <ScreenTitle>More</ScreenTitle>
        <View className="mt-inset">
          {places.map((p, i) => (
            <View key={p.title}>
              {i ? <Separator /> : null}
              <ListRow
                leading={<IconDisc symbol={p.symbol} tone={c.primary} />}
                title={p.title}
                subtitle={p.subtitle}
                note={p.value}
                chevron
                onPress={() => router.push(p.href)}
              />
            </View>
          ))}
        </View>

        <View className="mx-margin mt-group gap-item rounded-card bg-card p-inset">
          <Text className="text-[13px] font-medium text-muted-foreground">Your plan</Text>
          <Meter
            label="Free plan"
            value={Math.min(used, FREE_INVOICES_PER_MONTH)}
            max={FREE_INVOICES_PER_MONTH}
            valueText={`${used} of ${FREE_INVOICES_PER_MONTH} invoices this month`}
          />
          <ListRowLink onPress={() => router.push("/plan")} />
        </View>
      </ScrollView>
      <TabActionFab action={tabAction} />
    </View>
  );
}

function ListRowLink({ onPress }: { onPress: () => void }) {
  return (
    <View className="-mx-inset">
      <ListRow title="See what each plan includes" chevron onPress={onPress} />
    </View>
  );
}
