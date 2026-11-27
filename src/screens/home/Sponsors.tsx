import React, { useMemo, useState } from "react";
import {
  Image,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import GradientText from "../../components/common/GradientText";

// ---------- Types & data ----------

const TIERS = ["Platinum", "Gold", "Silver", "Bronze", "Exhibitor"] as const;
const FILTERS = [...TIERS, "All Sponsors"] as const;

export type SponsorTier = (typeof TIERS)[number];
type SponsorFilter = (typeof FILTERS)[number];

export type Sponsor = {
  id: string;
  name: string;
  tier: SponsorTier;
  /** e.g. require("../../assets/images/logo.png") or { uri: "https://..." } */
  logo?: ImageSourcePropType;
};

// Placeholder data: replace with your real sponsors or API results
const SAMPLE_SPONSORS: Sponsor[] = [
  { id: "1", name: "Sample Sponsor A", tier: "Platinum" },
  { id: "2", name: "Sample Sponsor B", tier: "Platinum" },
  { id: "3", name: "Sample Sponsor C", tier: "Gold" },
  { id: "4", name: "Sample Sponsor D", tier: "Silver" },
  { id: "5", name: "Sample Sponsor E", tier: "Bronze" },
  { id: "6", name: "Sample Sponsor F", tier: "Exhibitor" },
];

// ---------- Button group ----------

type FilterGroupProps = {
  selected: SponsorFilter;
  onSelect: (filter: SponsorFilter) => void;
};

function FilterGroup({ selected, onSelect }: FilterGroupProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      // Centers the group on wide screens, scrolls on narrow ones
      contentContainerClassName="grow justify-center px-4"
    >
      <View
        accessibilityRole="tablist"
        className="flex-row overflow-hidden rounded-full border border-white/10 bg-white/5"
      >
        {FILTERS.map((filter, index) => {
          const active = filter === selected;
          return (
            <Pressable
              key={filter}
              onPress={() => onSelect(filter)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              className={`h-12 items-center justify-center px-5 active:opacity-70 ${
                index > 0 ? "border-l border-white/10" : ""
              } ${active ? "bg-white/15" : "bg-transparent"}`}
            >
              <Text
                className={`text-sm ${active ? "text-cyan-200" : "text-white"}`}
                style={{ fontFamily: "Poppins_600SemiBold" }}
              >
                {filter}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

// ---------- Sponsor card ----------

function SponsorCard({ name, tier, logo }: Sponsor) {
  return (
    <View className="w-1/2 p-2">
      <View className="h-32 items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-3">
        {logo ? (
          <Image
            source={logo}
            resizeMode="contain"
            accessibilityLabel={name}
            className="h-14 w-full"
          />
        ) : (
          <Text
            numberOfLines={2}
            className="text-center text-base text-white"
            style={{ fontFamily: "Poppins_600SemiBold" }}
          >
            {name}
          </Text>
        )}
        <Text
          className="mt-2 text-xs text-white/50"
          style={{ fontFamily: "Poppins_400Regular" }}
        >
          {tier}
        </Text>
      </View>
    </View>
  );
}

// ---------- Section ----------

type SponsorsProps = {
  sponsors?: Sponsor[];
};

export default function Sponsors({
  sponsors = SAMPLE_SPONSORS,
}: SponsorsProps) {
  const [selected, setSelected] = useState<SponsorFilter>("All Sponsors");

  const visible = useMemo(
    () =>
      selected === "All Sponsors"
        ? sponsors
        : sponsors.filter((sponsor) => sponsor.tier === selected),
    [selected, sponsors],
  );

  return (
    <View className="w-full bg-[#0C0124] py-10">
      <View className="items-center px-4">
        <GradientText
          colors={["#4FB8EE", "#7C6CF8"]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={{
            fontFamily: "Poppins_800ExtraBold",
            fontSize: 40,
            lineHeight: 52,
          }}
        >
          Sponsors
        </GradientText>
        <Text
          className="mb-6 mt-2 text-center text-sm text-white/80"
          style={{ fontFamily: "Poppins_400Regular" }}
        >
          Our partners and sponsors powering this event.
        </Text>
      </View>

      <FilterGroup selected={selected} onSelect={setSelected} />

      <View className="mt-4 flex-row flex-wrap px-2">
        {visible.length > 0 ? (
          visible.map((sponsor) => (
            <SponsorCard key={sponsor.id} {...sponsor} />
          ))
        ) : (
          <Text
            className="w-full py-8 text-center text-white/60"
            style={{ fontFamily: "Poppins_400Regular" }}
          >
            No {selected} sponsors yet.
          </Text>
        )}
      </View>
    </View>
  );
}
