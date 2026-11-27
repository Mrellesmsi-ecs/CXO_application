import React from "react";
import { View } from "react-native";
import SpeakersSlider, { Speaker } from "../../components/common/SpeakerSlider";

// Replace with your real speakers
const speakers: Speaker[] = Array.from({ length: 6 }, (_, i) => ({
  id: i + 1,
  name: `Speaker ${i + 1}`,
  title: "Role, Company",
  image: `https://placehold.co/600x520/png?text=S${i + 1}`,
}));

export default function Speakers() {
  return (
    <View className="flex-1 justify-center bg-black px-4">
      <SpeakersSlider speakers={speakers} />
    </View>
  );
}
