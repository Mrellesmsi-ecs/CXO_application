import React, { useMemo, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Skeleton from "../ui/Skeleton";
export type Edge = "top" | "bottom" | "left" | "right";
import {
  ScrollApi,
  ScrollContext,
  ScrollListener,
} from "../../context/ScrollContext";

type Props = {
  children: React.ReactNode;
  /** Wrap content in a ScrollView. */
  scroll?: boolean;
  /** Push content above the keyboard (use for screens with inputs). */
  keyboardAvoiding?: boolean;
  /** Which sides get safe-area padding. Defaults to all four. */
  edges?: Edge[];
  /** Horizontal padding (px-5) around content. Set false for full-bleed sections. */
  padded?: boolean;
  statusBarStyle?: "dark" | "light" | "auto";
  /** Classes for the outer container (background etc.). */
  className?: string;
  /** Classes for the inner content area (padding, alignment, etc.). */
  contentClassName?: string;
  loading?: boolean;
  skeleton?: React.ReactNode;
  skeletonTone?: "light" | "dark";
};
function DefaultSkeleton({ tone }: { tone: "light" | "dark" }) {
  return (
    <View className="w-full px-6 pt-6">
      <Skeleton tone={tone} width="55%" height={28} radius={10} />
      <Skeleton tone={tone} height={14} style={{ marginTop: 20 }} />
      <Skeleton tone={tone} height={14} style={{ marginTop: 10 }} />
      <Skeleton tone={tone} width="80%" height={14} style={{ marginTop: 10 }} />
      <Skeleton
        tone={tone}
        height={180}
        radius={14}
        style={{ marginTop: 28 }}
      />
      <Skeleton
        tone={tone}
        width="55%"
        height={28}
        radius={10}
        style={{ marginTop: 20 }}
      />
      <Skeleton tone={tone} height={14} style={{ marginTop: 20 }} />
      <Skeleton tone={tone} height={14} style={{ marginTop: 10 }} />
      <Skeleton tone={tone} height={14} style={{ marginTop: 10 }} />
      <Skeleton tone={tone} height={14} style={{ marginTop: 10 }} />
      <Skeleton tone={tone} height={50} style={{ marginTop: 10 }} />
      <Skeleton tone={tone} height={14} style={{ marginTop: 10 }} />
      <Skeleton tone={tone} height={14} style={{ marginTop: 10 }} />
      <Skeleton tone={tone} height={14} style={{ marginTop: 10 }} />
      <Skeleton tone={tone} height={14} style={{ marginTop: 10 }} />
      <Skeleton tone={tone} height={14} style={{ marginTop: 10 }} />
      <Skeleton tone={tone} height={14} style={{ marginTop: 10 }} />
    </View>
  );
}

const ALL_EDGES: Edge[] = ["top", "bottom", "left", "right"];

export default function Layout({
  children,
  scroll = false,
  keyboardAvoiding = false,
  edges = ALL_EDGES,
  padded = true,
  statusBarStyle = "dark",
  className = "bg-slate-50",
  contentClassName = "",
  loading = false,
  skeleton,
  skeletonTone = "light",
}: Props) {
  const insets = useSafeAreaInsets();
  const [overlay, setOverlay] = useState<React.ReactNode>(null);
  const scrollState = useRef({ y: 0, height: 0 });
  const listeners = useRef(new Set<ScrollListener>());

  const scrollApi = useMemo<ScrollApi>(
    () => ({
      subscribe: (fn) => {
        listeners.current.add(fn);
        return () => {
          listeners.current.delete(fn);
        };
      },
      getScroll: () => scrollState.current,
      setOverlay,
    }),
    [setOverlay],
  );

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, layoutMeasurement } = e.nativeEvent;
    scrollState.current = {
      y: contentOffset.y,
      height: layoutMeasurement.height,
    };
    listeners.current.forEach((fn) =>
      fn(contentOffset.y, layoutMeasurement.height),
    );
  };

  const inner = loading
    ? (skeleton ?? <DefaultSkeleton tone={skeletonTone} />)
    : children;

  const safePadding = {
    paddingTop: edges.includes("top") ? insets.top : 0,
    paddingBottom: edges.includes("bottom") ? insets.bottom : 0,
    paddingLeft: edges.includes("left") ? insets.left : 0,
    paddingRight: edges.includes("right") ? insets.right : 0,
  };

  const gutter = padded ? "px-5" : "";

  const body = scroll ? (
    <ScrollView
      className="flex-1"
      contentContainerClassName={`flex-grow ${gutter} ${contentClassName}`}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      scrollEnabled={!loading}
      onScroll={handleScroll}
      onLayout={(e) => {
        scrollState.current.height = e.nativeEvent.layout.height;
      }}
      // --- smooth scrolling ---
      scrollEventThrottle={16} // report scroll at 60fps (helps any scroll-linked animation)
      decelerationRate="normal" // natural momentum on iOS
      bounces // iOS rubber-band
      alwaysBounceVertical
      overScrollMode="always" // Android end-of-list stretch/glow
      nestedScrollEnabled // lets the video WebView and the page scroll together
      automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
    >
      {inner}
    </ScrollView>
  ) : (
    <View className={`flex-1 ${gutter} ${contentClassName}`}>{inner}</View>
  );

  // iOS needs "padding"; Android already resizes the window for the keyboard.
  const content = keyboardAvoiding ? (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {body}
    </KeyboardAvoidingView>
  ) : (
    body
  );
  return (
    <ScrollContext.Provider value={scrollApi}>
      <View className={`flex-1 ${className}`} style={safePadding}>
        <StatusBar style={statusBarStyle} />
        {content}
        {overlay}
      </View>
    </ScrollContext.Provider>
  );
}
