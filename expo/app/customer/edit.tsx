import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { Field, Page } from "@/components/app/ui";
import { HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { success } from "@/lib/haptics";
import { actions, newId, useData } from "@/lib/store";

export default function EditCustomer() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const data = useData();
  const toast = useToast();
  const existing = id ? data.customers.find((c) => c.id === id) : undefined;
  const [name, setName] = useState(existing?.name ?? "");
  const [email, setEmail] = useState(existing?.email ?? "");
  const [phone, setPhone] = useState(existing?.phone ?? "");
  const [address, setAddress] = useState(existing?.address ?? "");
  const [error, setError] = useState("");

  function save() {
    if (!name.trim()) return setError("Enter the customer's name.");
    actions.saveCustomer({ id: existing?.id ?? newId(), name: name.trim(), email: email.trim(), phone: phone.trim(), address: address.trim() });
    success();
    toast.show({ message: `${name.trim()} saved`, symbol: "checkmark.circle" });
    router.back();
  }

  return (
    <Page>
      <HeaderActions actions={[{ icon: "xmark", label: "Close", onPress: () => router.back() }]} />
      <Field label="Name" value={name} onChangeText={(t) => (setName(t), setError(""))} error={error} autoFocus={!existing} autoCapitalize="words" textContentType="name" />
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" />
      <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" textContentType="telephoneNumber" />
      <Field label="Address" value={address} onChangeText={setAddress} multiline textContentType="fullStreetAddress" />
      <Button onPress={save}>Save customer</Button>
    </Page>
  );
}
