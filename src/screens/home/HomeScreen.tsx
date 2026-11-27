import React, { useEffect, useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  useFonts,
  Poppins_500Medium,
  Poppins_700Bold,
  Poppins_800ExtraBold,
} from "@expo-google-fonts/poppins";
import Layout from "../../components/layout/Layout";
import FadeInView from "../../components/common/FadeInView";
import GradientText from "../../components/common/GradientText";
import { About } from "./About";
import { Conference } from "./Conference";
import Sponsors from "./Sponsors";
import { Speakers } from "./Speakers";
const CYAN = "#14DFFF";
const PURPLE = "#6A0DFF";
console.log("Sponsors is:", typeof Sponsors, Sponsors);
export default function HomeScreen() {
  // ---- ALL hooks first, no returns above this block ----
  const { width } = useWindowDimensions();
  const [fontsLoaded] = useFonts({
    Poppins_500Medium,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });
  const [minTimePassed, setMinTimePassed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinTimePassed(true), 2000);
    return () => clearTimeout(timer);
  }, []);
  // -------------------------------------------------------

  const isLoading = !fontsLoaded || !minTimePassed;
  const itSize = width * 0.55;
  const rethinkSize = width * 0.085;

  return (
    <Layout
      scroll
      edges={["top", "left", "right"]}
      padded={false}
      loading={isLoading}
      skeletonTone="dark"
      className="bg-[#0A0420]"
      statusBarStyle="light"
      contentClassName="pb-10 pt-20"
    >
      <View className="w-full items-center px-6 pb-8">
        <FadeInView>
          <View className="items-center">
            <GradientText
              colors={[CYAN, PURPLE]}
              style={{
                fontFamily: "Poppins_700Bold",
                fontSize: rethinkSize,
                lineHeight: rethinkSize * 1.3,
                letterSpacing: 0.5,
              }}
            >
              RETHINKING
            </GradientText>

            <GradientText
              colors={[CYAN, PURPLE]}
              start={{ x: 0.5, y: 0.1 }}
              end={{ x: 0.5, y: 0.85 }}
              style={{
                fontFamily: "Poppins_800ExtraBold",
                fontSize: itSize,
                lineHeight: itSize * 1.15,
                includeFontPadding: false,
              }}
            >
              IT
            </GradientText>
          </View>
        </FadeInView>

        <FadeInView delay={200}>
          <View className="mt-8 items-center">
            <Text
              style={{
                fontFamily: "Poppins_700Bold",
                fontSize: width * 0.1,
                lineHeight: width * 0.12,
              }}
              className="text-white"
            >
              POWERING THE
            </Text>
            <Text
              style={{
                fontFamily: "Poppins_700Bold",
                fontSize: width * 0.058,
                lineHeight: width * 0.075,
              }}
              className="text-white"
            >
              AI-DRIVEN ENTERPRISE
            </Text>
          </View>
        </FadeInView>

        <FadeInView delay={400}>
          <View className="mt-8 w-full min-w-[280px] rounded-2xl border border-white/15 bg-white/10 px-5 py-3">
            <View className="flex-row items-center justify-center py-3">
              <Ionicons name="calendar-outline" size={26} color="#06B6D4" />
              <Text
                style={{ fontFamily: "Poppins_500Medium" }}
                className="ml-5 text-base text-white"
              >
                October 20-23, 2027
              </Text>
            </View>
            <View className="h-px bg-white/80" />
            <View className="flex-row items-center justify-center py-3">
              <Ionicons name="location-outline" size={26} color="#06B6D4" />
              <Text
                style={{ fontFamily: "Poppins_500Medium" }}
                className="ml-5 text-base text-white"
              >
                Shangri-La Boracay
              </Text>
            </View>
          </View>
        </FadeInView>
      </View>
      <About />
      <FadeInView delay={200}>
        <View className=" items-center px-6 pt-20">
          <Conference />
        </View>
      </FadeInView>
      <FadeInView delay={200}>
        <View className="w-full pt-10">
          <Sponsors />
        </View>
      </FadeInView>
      <FadeInView delay={200}>
        <View className="w-full pt-10">
          <Speakers />
        </View>
      </FadeInView>
    </Layout>
  );
}
