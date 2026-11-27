import React, { useState } from "react";
import { Image, LayoutChangeEvent, Pressable, Text, View } from "react-native";
import Animated, {
  SharedValue,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

export type Speaker = {
  id: string | number;
  name: string;
  title?: string;
  image: string;
};

type Metrics = {
  large: number;
  gap: number;
  step: number;
  height: number;
  lefts: number[]; // left edge of each visible position
  widths: number[]; // card width at each position
};

// Phones show large + small; wider screens show large + medium + small
function getMetrics(total: number): Metrics {
  const narrow = total < 600;
  const gap = narrow ? 12 : 24;
  const large = Math.round(
    narrow ? (total - gap) * 0.75 : (total - gap * 2) * 0.52,
  );
  const medium = Math.round((total - gap * 2) * 0.32);
  const widths = narrow
    ? [large, total - large - gap]
    : [large, medium, total - large - medium - gap * 2];

  const lefts = [0];
  widths.forEach((w, i) => lefts.push(lefts[i] + w + gap));
  widths.push(0); // just off-screen

  return {
    large,
    gap,
    step: large + gap,
    height: narrow ? 260 : 450,
    lefts,
    widths,
  };
}

type CardProps = {
  speaker: Speaker;
  index: number;
  isLast: boolean;
  scrollX: SharedValue<number>;
  metrics: Metrics;
  onPress: () => void;
};

function SpeakerCard({
  speaker,
  index,
  isLast,
  scrollX,
  metrics,
  onPress,
}: CardProps) {
  const { large, gap, step, height, lefts, widths } = metrics;

  const cardStyle = useAnimatedStyle(() => {
    // 0 = active, 1 = next, -1 = just left (fractions while dragging)
    const position = index - scrollX.value / step;
    let x = 0;
    let width = 0;

    if (position < 0) {
      // Leaving: stay pinned to the left edge and shrink
      width = Math.max(0, (1 + position) * step - gap);
    } else {
      const i = Math.min(Math.floor(position), widths.length - 2);
      const t = Math.min(position - i, 1);
      x = lefts[i] + (lefts[i + 1] - lefts[i]) * t;
      width = widths[i] + (widths[i + 1] - widths[i]) * t;
    }

    return { width, transform: [{ translateX: x - position * step }] };
  });

  const captionStyle = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - Math.abs(index - scrollX.value / step) * 2),
  }));

  return (
    <View style={{ width: large, height, marginRight: isLast ? 0 : gap }}>
      <Animated.View style={[{ height }, cardStyle]}>
        <Pressable
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={speaker.name}
          className="flex-1 items-center overflow-hidden rounded-3xl bg-neutral-800"
        >
          {/* items-center on the parent keeps this centred as the card narrows */}
          <Image
            source={{ uri: speaker.image }}
            resizeMode="cover"
            style={{ width: large, height }}
          />
          <Animated.View
            style={[
              { position: "absolute", bottom: 0, width: large },
              captionStyle,
            ]}
          >
            <View className="items-center bg-black/40 px-4 py-4">
              <Text numberOfLines={1} className="text-xl font-bold text-white">
                {speaker.name}
              </Text>
              {speaker.title ? (
                <Text numberOfLines={1} className="text-sm text-white/80">
                  {speaker.title}
                </Text>
              ) : null}
            </View>
          </Animated.View>
        </Pressable>
      </Animated.View>
    </View>
  );
}

export default function SpeakersSlider({ speakers }: { speakers: Speaker[] }) {
  const [total, setTotal] = useState(0);
  const scrollX = useSharedValue(0);
  const scrollRef = useAnimatedRef<Animated.ScrollView>();

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });

  const onLayout = (e: LayoutChangeEvent) =>
    setTotal(e.nativeEvent.layout.width);

  const metrics = total > 0 ? getMetrics(total) : null;

  return (
    <View className="w-full" onLayout={onLayout}>
      {metrics && (
        <Animated.ScrollView
          ref={scrollRef}
          horizontal
          onScroll={onScroll}
          scrollEventThrottle={16}
          snapToInterval={metrics.step}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          removeClippedSubviews={false}
          // Extra space so the last speaker can reach the large position
          contentContainerStyle={{ paddingRight: total - metrics.large }}
        >
          {speakers.map((speaker, index) => (
            <SpeakerCard
              key={speaker.id}
              speaker={speaker}
              index={index}
              isLast={index === speakers.length - 1}
              scrollX={scrollX}
              metrics={metrics}
              onPress={() =>
                scrollRef.current?.scrollTo({
                  x: index * metrics.step,
                  animated: true,
                })
              }
            />
          ))}
        </Animated.ScrollView>
      )}
    </View>
  );
}
