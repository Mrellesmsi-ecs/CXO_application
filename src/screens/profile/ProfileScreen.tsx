import React from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Layout from "../../components/layout/Layout";
import FadeInView from "../../components/common/FadeInView";
import Button from "../../components/ui/Button";
import { useAuth } from "../../hooks/useAuth";

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  return (
    <Layout edges={["top", "left", "right"]} contentClassName="pt-8">
      <FadeInView className="items-center">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-primary-light">
          <Ionicons name="person" size={44} color="#4F46E5" />
        </View>
        <Text className="mt-4 text-2xl font-bold text-ink">{user?.name}</Text>
        <Text className="text-base text-muted">{user?.role}</Text>
        <Text className="mb-10 mt-1 text-sm text-muted">{user?.email}</Text>
      </FadeInView>
      <Button title="Sign Out" variant="outline" onPress={signOut} />
    </Layout>
  );
}
