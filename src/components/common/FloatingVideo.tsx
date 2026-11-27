import React, { useCallback, useEffect, useState } from "react";
import { LayoutChangeEvent, Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDecay,
} from "react-native-reanimated";
import YoutubePlayer, { YoutubeIframeRef } from "react-native-youtube-iframe";

type Props = {
  videoId: string;
  startAt: number; // seconds (can be fractional)
  width: number;
  playerRef: React.RefObject<YoutubeIframeRef | null>;
  onClose: () => void;
  onChangeState?: (state: string) => void;
};

const MARGIN = 16;

const clamp = (value: number, min: number, max: number) => {
  "worklet";
  return Math.min(Math.max(value, min), max);
};

export default function FloatingVideo({
  videoId,
  startAt,
  width,
  playerRef,
  onClose,
  onChangeState,
}: Props) {
  const height = Math.round((width * 9) / 16);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  // Offset from the default bottom-right position (0 or negative)
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  // Furthest the video can travel left and up
  const minX = useSharedValue(0);
  const minY = useSharedValue(0);
  const [area, setArea] = useState({ width: 0, height: 0 });

  const handleAreaLayout = useCallback((e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    setArea({ width: w, height: h });
  }, []);

  // Update the limits, and pull the video back inside after a resize
  useEffect(() => {
    if (!area.width || !area.height) return;
    minX.value = Math.min(0, -(area.width - width - MARGIN * 2));
    minY.value = Math.min(0, -(area.height - height - MARGIN * 2));
    x.value = clamp(x.value, minX.value, 0);
    y.value = clamp(y.value, minY.value, 0);
  }, [area, width, height, minX, minY, x, y]);

  const pan = Gesture.Pan()
    .minDistance(4) // smaller movements count as a tap
    .onStart(() => {
      cancelAnimation(x); // catch the video if it's still gliding
      cancelAnimation(y);
      startX.value = x.value;
      startY.value = y.value;
    })
    .onUpdate((e) => {
      x.value = clamp(startX.value + e.translationX, minX.value, 0);
      y.value = clamp(startY.value + e.translationY, minY.value, 0);
    })
    .onEnd((e) => {
      // Glide a little after release, stopping at the edges
      x.value = withDecay({
        velocity: e.velocityX,
        deceleration: 0.99,
        clamp: [minX.value, 0],
      });
      y.value = withDecay({
        velocity: e.velocityY,
        deceleration: 0.99,
        clamp: [minY.value, 0],
      });
    });

  // The touch layer covers the player, so a tap has to toggle play/pause here
  const tap = Gesture.Tap()
    .runOnJS(true)
    .onEnd((_, success) => {
      if (success && ready) setPlaying((p) => !p);
    });

  const gesture = Gesture.Exclusive(pan, tap);

  const dragStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }));

  // Keep our state in step with the player
  const handleChangeState = useCallback(
    (state: string) => {
      if (state === "playing") setPlaying(true);
      if (state === "paused" || state === "ended") setPlaying(false);
      onChangeState?.(state);
    },
    [onChangeState],
  );

  // When the player is ready: jump to where the page video was, then play.
  // Switching `play` from false to true after ready makes the start reliable.
  const handleReady = useCallback(() => {
    if (startAt > 0) playerRef.current?.seekTo(startAt, true);
    setReady(true);
    setPlaying(true);
  }, [playerRef, startAt]);

  return (
    // Full-size layer used for measuring bounds; touches pass through it
    <View
      pointerEvents="box-none"
      onLayout={handleAreaLayout}
      style={[StyleSheet.absoluteFill, { zIndex: 999, elevation: 12 }]}
    >
      <Animated.View
        style={[
          {
            position: "absolute",
            right: MARGIN,
            bottom: MARGIN,
            width,
            height,
          },
          dragStyle,
        ]}
      >
        <MotiView
          from={{ opacity: 0, translateY: 40, scale: 0.9 }}
          animate={{ opacity: 1, translateY: 0, scale: 1 }}
          transition={{ type: "timing", duration: 300 }}
          style={{
            width,
            height,
            borderRadius: 12,
            backgroundColor: "#000",
            elevation: 12,
            shadowColor: "#000",
            shadowOpacity: 0.4,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 6 },
          }}
        >
          {/* overflow is on the inner view so the shadow on the outer one isn't clipped */}
          <View style={{ flex: 1, borderRadius: 12, overflow: "hidden" }}>
            <YoutubePlayer
              ref={playerRef}
              width={width}
              height={height}
              videoId={videoId}
              play={playing}
              forceAndroidAutoplay
              initialPlayerParams={{ start: Math.floor(startAt) }}
              onReady={handleReady}
              onChangeState={handleChangeState}
              webViewProps={{ androidLayerType: "hardware" }}
            />
          </View>

          {/* Invisible layer over the whole video: drag to move, tap to play/pause */}
          <GestureDetector gesture={gesture}>
            <View collapsable={false} style={styles.touchLayer}>
              {ready && !playing && (
                <Ionicons name="play" size={40} color="#FFFFFF" />
              )}
            </View>
          </GestureDetector>

          {/* Close button, top-right corner */}
          <Pressable
            onPress={onClose}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Close video"
            style={styles.closeButton}
          >
            <Ionicons name="close" size={18} color="#FFFFFF" />
          </Pressable>
        </MotiView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  touchLayer: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 5,
    elevation: 13, // above the WebView on Android
    backgroundColor: "transparent",
  },
  closeButton: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.65)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
    elevation: 14, // keeps it above the touch layer on Android
  },
});
