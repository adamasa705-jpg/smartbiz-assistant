import { router } from "expo-router";
import { useState } from "react";

import { Field, Page } from "@/components/app/ui";
import { HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { actions, useData } from "@/lib/store";

export default function BusinessDetails() {
  const { business } = useData();
  const toast = useToast();
  const [name, setName] = useState(business.name);
  const [email, setEmail] = useState(business.email);
  const [phone, setPhone] = useState(business.phone);
  const [address, setAddress] = useState(business.address);

  return (
    <Page>
      <HeaderActions actions={[{ icon: "xmark", label: "Close", onPress: () => router.back() }]} />
      <Text className="text-[15px] text-muted-foreground">These details are printed at the top of your invoices and quotations.</Text>
      <Field label="Business name" value={name} onChangeText={setName} autoCapitalize="words" textContentType="organizationName" />
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" />
      <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" textContentType="telephoneNumber" />
      <Field label="Address" value={address} onChangeText={setAddress} multiline textContentType="fullStreetAddress" />
      <Button
        onPress={() => {
          actions.saveBusiness({ name: name.trim() || "Your Business Name", email: email.trim(), phone: phone.trim(), address: address.trim() });
          toast.show({ message: "Business details saved", symbol: "checkmark.circle" });
          router.back();
        }}
      >
        Save details
      </Button>
    </Page>
  );
}
