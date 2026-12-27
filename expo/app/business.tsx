import { useT } from "@/lib/language";
import { DEFAULT_BUSINESS_NAME } from "@/lib/config";
import { router } from "expo-router";
import { useState } from "react";

import { Field, Page } from "@/components/app/ui";
import { HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { actions, useData } from "@/lib/store";

export default function BusinessDetails() {
  const tr = useT();
  const { business } = useData();
  const toast = useToast();
  const [name, setName] = useState(business.name === DEFAULT_BUSINESS_NAME ? "" : business.name);
  const [email, setEmail] = useState(business.email);
  const [phone, setPhone] = useState(business.phone);
  const [address, setAddress] = useState(business.address);

  return (
    <Page>
      <HeaderActions actions={[{ icon: "xmark", label: tr("Close"), onPress: () => router.back() }]} />
      <Text className="text-[15px] text-muted-foreground">{tr("These details are printed at the top of your invoices and quotations.")}</Text>
      <Field label={tr("Business name")} placeholder={tr(DEFAULT_BUSINESS_NAME)} value={name} onChangeText={setName} autoCapitalize="words" textContentType="organizationName" />
      <Field label={tr("Email")} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" />
      <Field label={tr("Phone")} value={phone} onChangeText={setPhone} keyboardType="phone-pad" textContentType="telephoneNumber" />
      <Field label={tr("Address")} value={address} onChangeText={setAddress} multiline textContentType="fullStreetAddress" />
      <Button
        onPress={() => {
          actions.saveBusiness({ name: name.trim() || DEFAULT_BUSINESS_NAME, email: email.trim(), phone: phone.trim(), address: address.trim() });
          toast.show({ message: tr("Business details saved"), symbol: "checkmark.circle" });
          router.back();
        }}
      >
        {tr("Save details")}
      </Button>
    </Page>
  );
}
