import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { MotiView } from "moti";
import {
  useFonts,
  Poppins_400Regular,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
} from "@expo-google-fonts/poppins";
import GradientText from "../../components/common/GradientText";
import { useRevealOnScroll } from "../../hooks/useRevealOnScroll";

// ---------- Data & theme ----------

const STATS = [
  { value: 4, suffix: "", label: "Days" },
  { value: 600, suffix: "+", label: "Participants" },
  { value: 30, suffix: "+", label: "Speakers" },
  { value: 38, suffix: "", label: "Sessions" },
  { value: 52, suffix: "", label: "Exhibitors" },
  { value: 50, suffix: "+", label: "Brands" },
] as const;

const COLORS = {
  headingAccent: ["#4F8DF0", "#8B5CF6"] as const,
  subtitle: "#D9D5EA",
  number: "#E9E7FF",
  divider: "rgba(255, 255, 255, 0.28)",
  label: "#E9E7FF",
  glassTint: "rgba(255, 255, 255, 0.07)",
  glassBorder: "rgba(255, 255, 255, 0.22)",
  glassHighlight: [
    "rgba(255, 255, 255, 0.20)",
    "rgba(255, 255, 255, 0.02)",
  ] as const,
};

// Tune the glass look here
const GLASS = { intensity: 35, tint: "dark" as const };

const SIDE_PADDING = 24;
const GAP = 12;
const MAX_CONTENT_WIDTH = 1200;

// ---------- Count-up hook (starts only when `active` is true) ----------

function useCountUp(target: number, duration = 1800, delay = 0, active = true) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;

    let frame = 0;
    let startTime: number | null = null;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    const timer = setTimeout(() => {
      frame = requestAnimationFrame(tick);
    }, delay);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [target, duration, delay, active]);

  return value;
}

// ---------- Fade-up that plays when `active` becomes true ----------

type RevealProps = {
  active: boolean;
  delay?: number;
  className?: string;
  children: React.ReactNode;
};

function Reveal({ active, delay = 0, className, children }: RevealProps) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 24 }}
      animate={{ opacity: active ? 1 : 0, translateY: active ? 0 : 24 }}
      transition={{ type: "timing", duration: 600, delay: active ? delay : 0 }}
      className={className}
    >
      {children}
    </MotiView>
  );
}

// ---------- Glass stat card ----------

type StatCardProps = {
  value: number;
  suffix: string;
  label: string;
  index: number;
  cardWidth: number;
  active: boolean;
};

function StatCard({
  value,
  suffix,
  label,
  index,
  cardWidth,
  active,
}: StatCardProps) {
  const delay = 250 + index * 120;
  const count = useCountUp(value, 1800, delay, active);
  const numberSize = Math.min(cardWidth * 0.3, 44);
  const letterSpacing = 2.5;

  return (
    <MotiView
      from={{ opacity: 0, translateY: 24, scale: 0.95 }}
      animate={{
        opacity: active ? 1 : 0,
        translateY: active ? 0 : 24,
        scale: active ? 1 : 0.95,
      }}
      transition={{ type: "timing", duration: 600, delay: active ? delay : 0 }}
      style={{ width: cardWidth }}
    >
      <BlurView
        intensity={GLASS.intensity}
        tint={GLASS.tint}
        style={styles.glass}
      >
        {/* Soft diagonal shine that gives the frosted-glass look */}
        <LinearGradient
          colors={COLORS.glassHighlight}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <View className="items-center px-3 py-6">
          <Text
            style={{
              fontFamily: "Poppins_800ExtraBold",
              fontSize: numberSize,
              lineHeight: numberSize * 1.25,
              color: COLORS.number,
              fontVariant: ["tabular-nums"],
            }}
          >
            {count}
            {suffix}
          </Text>

          <View
            style={{ backgroundColor: COLORS.divider }}
            className="my-3 h-px w-3/4"
          />

          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={{
              fontFamily: "Poppins_600SemiBold",
              fontSize: 11,
              letterSpacing,
              paddingLeft: letterSpacing,
              color: COLORS.label,
              textTransform: "uppercase",
            }}
          >
            {label}
          </Text>
        </View>
      </BlurView>
    </MotiView>
  );
}

// ---------- Section ----------

export const Conference = () => {
  // All hooks first, before any early return
  const { width } = useWindowDimensions();
  const { revealed, onLayout } = useRevealOnScroll(0.3);
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });

  if (!fontsLoaded) return null;

  const columns = width >= 1024 ? 6 : width >= 700 ? 3 : 2;
  const contentWidth = Math.min(width, MAX_CONTENT_WIDTH) - SIDE_PADDING * 2;
  const cardWidth = Math.floor((contentWidth - GAP * (columns - 1)) / columns);

  const headingSize = Math.min(width * 0.085, 44);
  const headingStyle = {
    fontFamily: "Poppins_700Bold",
    fontSize: headingSize,
    lineHeight: headingSize * 1.3,
  };

  return (
    <View
      onLayout={onLayout}
      style={{ paddingHorizontal: SIDE_PADDING }}
      className="w-full items-center pb-14 pt-16"
    >
      <Reveal active={revealed} className="items-center">
        <Text style={[headingStyle, { color: "#FFFFFF" }]}>Conference by</Text>
        <GradientText colors={COLORS.headingAccent} style={headingStyle}>
          the Numbers
        </GradientText>
      </Reveal>

      <Reveal active={revealed} delay={150}>
        <Text
          style={{
            fontFamily: "Poppins_400Regular",
            fontSize: 15,
            lineHeight: 24,
            color: COLORS.subtitle,
          }}
          className="mt-4 max-w-[520px] text-center"
        >
          The key figures behind a powerful gathering of industry leaders,
          innovators, and technology decision-makers.
        </Text>
      </Reveal>

      <View
        style={{ width: contentWidth, gap: GAP }}
        className="mt-10 flex-row flex-wrap justify-center"
      >
        {STATS.map((stat, index) => (
          <StatCard
            key={stat.label}
            {...stat}
            index={index}
            cardWidth={cardWidth}
            active={revealed}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // overflow: hidden is required, otherwise BlurView ignores borderRadius
  glass: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    backgroundColor: COLORS.glassTint,
  },
});

export default Conference;
