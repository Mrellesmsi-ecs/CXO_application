import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  AppState,
  Easing,
  GestureResponderEvent,
  LayoutChangeEvent,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useEvent } from "expo";
import { LinearGradient } from "expo-linear-gradient";
import { VideoView, useVideoPlayer, type VideoSource } from "expo-video";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Formik, type FormikHelpers } from "formik";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";
import {
  useFonts,
  Poppins_400Regular,
  Poppins_600SemiBold,
  Poppins_800ExtraBold,
} from "@expo-google-fonts/poppins";
import Layout from "../../components/layout/Layout";
import GradientText from "../../components/common/GradientText";
import { FormikFloatingInput } from "../../components/ui/FormikFloatingInput";
import { loginSchema } from "../../utils/validation";
import { useAuth } from "../../hooks/useAuth";

// ============================================================
// Config
// ============================================================

const BG_VIDEO: VideoSource = require("../../assets/videos/CXO.mp4");

const COPY = {
  brand: "CXO APPLICATION",
  titleTop: "Rethinking",
  titleHighlight: "IT",
  subtitle: "Sign in to your executive dashboard",
};

// Add your links; an empty string makes the label do nothing
const LEGAL_URLS = { terms: "", privacy: "" };

const COLORS = {
  background: "#0A0420",
  primary: "#4F46E5",
  white: "#FFFFFF",
  textDark: "#111827",
  textSoft: "rgba(255,255,255,0.85)",
  textMuted: "rgba(255,255,255,0.55)",
  error: "#FCA5A5",
};

const FONTS = {
  regular: "Poppins_400Regular",
  semiBold: "Poppins_600SemiBold",
  extraBold: "Poppins_800ExtraBold",
};

// Blue gradient for "IT", top to bottom
const IT_GRADIENT: [string, string] = ["#38BDF8", "#1D4ED8"];

// Soft blue fade behind the legal text, top to bottom
const FOOTER_GRADIENT: [string, string] = [
  "rgba(29,78,216,0)",
  "rgba(29,78,216,0.45)",
];

// Darkness over the video: 0 = none, 1 = black
const VIDEO_DIM = 0.7;

type SocialProvider = "Google" | "Apple";
type LoginValues = { email: string; password: string };

const INITIAL_VALUES: LoginValues = { email: "", password: "" };

const openUrl = (url: string) => {
  if (url) Linking.openURL(url);
};

// ============================================================
// Background video
// ============================================================

function VideoBackground({ source }: { source: VideoSource }) {
  // Fixed to the window size so the video doesn't rescale with the keyboard
  const { width, height } = useWindowDimensions();

  const player = useVideoPlayer(source, (instance) => {
    instance.loop = true;
    instance.muted = true;
    instance.play();
  });

  const { status, error } = useEvent(player, "statusChange", {
    status: player.status,
  });

  useEffect(() => {
    if (status === "readyToPlay") player.play();
    if (status === "error") {
      console.warn("[LoginScreen] Video failed:", error?.message);
    }
  }, [status, error, player]);

  // Resume playback when the app returns to the foreground
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") player.play();
    });
    return () => subscription.remove();
  }, [player]);

  return (
    <View pointerEvents="none" style={[styles.background, { width, height }]}>
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
        allowsPictureInPicture={false}
        surfaceType="textureView" // Android: lets overlays draw above the video
      />
      <View style={[StyleSheet.absoluteFill, styles.dim]} />
      <LinearGradient
        colors={["rgba(10,4,32,0)", "rgba(10,4,32,0.75)"]}
        locations={[0.4, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

// ============================================================
// Header
// ============================================================

function BrandBadge({ top }: { top: number }) {
  return (
    <View style={[styles.brandRow, { top }]}>
      {/*  <View style={styles.brandIcon}>
        <Ionicons name="briefcase" size={18} color={COLORS.white} />
      </View>
      <Text style={styles.brandText}>{COPY.brand}</Text> */}
    </View>
  );
}

function Title({ scale }: { scale: number }) {
  const { width } = useWindowDimensions();
  const topSize = Math.min(width * 0.1, 42) * scale;
  const highlightSize = Math.min(width * 0.22, 96) * scale;

  return (
    <View style={styles.titleBlock}>
      <Text
        style={[
          styles.title,
          { fontSize: topSize, lineHeight: topSize * 1.15 },
        ]}
      >
        {COPY.titleTop}
      </Text>
      <GradientText
        colors={IT_GRADIENT}
        start={{ x: 0.5, y: 0.1 }}
        end={{ x: 0.5, y: 0.85 }}
        style={{
          fontFamily: FONTS.extraBold,
          fontSize: highlightSize,
          lineHeight: highlightSize * 1.05,
          includeFontPadding: false,
          textAlign: "center",
        }}
      >
        {COPY.titleHighlight}
      </GradientText>
    </View>
  );
}

// ============================================================
// Buttons
// ============================================================

type RippleItem = { id: number; x: number; y: number };

type RippleProps = RippleItem & {
  size: number;
  color: string;
  onDone: (id: number) => void;
};

function Ripple({ id, x, y, size, color, onDone }: RippleProps) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 550,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished) onDone(id);
    });
    return () => animation.stop();
  }, [id, onDone, progress]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity: progress.interpolate({
          inputRange: [0, 0.6, 1],
          outputRange: [1, 0.7, 0],
        }),
        transform: [
          {
            scale: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0.02, 1],
            }),
          },
        ],
      }}
    />
  );
}

type RippleButtonProps = {
  onPress: () => void;
  children: React.ReactNode;
  accessibilityLabel: string;
  backgroundColor?: string;
  rippleColor?: string;
  borderColor?: string;
  disabled?: boolean;
};

function RippleButton({
  onPress,
  children,
  accessibilityLabel,
  backgroundColor = COLORS.white,
  rippleColor = "rgba(0,0,0,0.18)",
  borderColor,
  disabled = false,
}: RippleButtonProps) {
  const [ripples, setRipples] = useState<RippleItem[]>([]);
  const [diameter, setDiameter] = useState(0);
  const nextId = useRef(0);
  const scale = useRef(new Animated.Value(1)).current;

  const animateScale = (toValue: number) =>
    Animated.spring(scale, {
      toValue,
      speed: 30,
      bounciness: 4,
      useNativeDriver: true,
    }).start();

  const handleLayout = ({ nativeEvent: { layout } }: LayoutChangeEvent) =>
    // Large enough to cover the button from any touch point
    setDiameter(Math.hypot(layout.width, layout.height) * 2);

  const handlePressIn = ({ nativeEvent }: GestureResponderEvent) => {
    const ripple = {
      id: nextId.current++,
      x: nativeEvent.locationX,
      y: nativeEvent.locationY,
    };
    setRipples((current) => [...current, ripple]);
    animateScale(0.98);
  };

  const removeRipple = useCallback((id: number) => {
    setRipples((current) => current.filter((ripple) => ripple.id !== id));
  }, []);

  return (
    <Animated.View style={[styles.buttonWrapper, { transform: [{ scale }] }]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={() => animateScale(1)}
        onLayout={handleLayout}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled }}
        style={[
          styles.button,
          { backgroundColor },
          !!borderColor && { borderWidth: 1.5, borderColor },
          disabled && styles.disabled,
        ]}
      >
        {ripples.map((ripple) => (
          <Ripple
            key={ripple.id}
            {...ripple}
            size={diameter}
            color={rippleColor}
            onDone={removeRipple}
          />
        ))}
        {/* No pointer events, so touch coordinates are relative to the button */}
        <View pointerEvents="none" style={styles.buttonContent}>
          {children}
        </View>
      </Pressable>
    </Animated.View>
  );
}

type SocialButtonProps = {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  label: string;
  onPress: () => void;
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
};

function SocialButton({
  icon,
  iconColor,
  label,
  onPress,
  backgroundColor = COLORS.white,
  textColor = COLORS.textDark,
  borderColor,
}: SocialButtonProps) {
  return (
    <RippleButton
      onPress={onPress}
      accessibilityLabel={label}
      backgroundColor={backgroundColor}
      borderColor={borderColor}
      // Light ripple on dark buttons, dark ripple on white ones
      rippleColor={
        backgroundColor === COLORS.white
          ? "rgba(0,0,0,0.18)"
          : "rgba(255,255,255,0.2)"
      }
    >
      <Ionicons name={icon} size={22} color={iconColor} />
      <Text
        style={{
          marginLeft: 12,
          fontFamily: FONTS.semiBold,
          fontSize: 15,
          color: textColor,
        }}
      >
        {label}
      </Text>
    </RippleButton>
  );
}
// ============================================================
// Sign-in panels
// ============================================================

function FadeInUp({ children }: { children: React.ReactNode }) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 16 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 300 }}
    >
      {children}
    </MotiView>
  );
}

function SignInOptions({ onUseEmail }: { onUseEmail: () => void }) {
  // TODO: connect to your auth provider
  const handleSocial = (provider: SocialProvider) =>
    Alert.alert(
      `${provider} sign-in`,
      "Connect this button to your auth provider.",
    );

  return (
    <FadeInUp>
      <SocialButton
        icon="logo-google"
        iconColor="#EA4335"
        backgroundColor="transparent"
        borderColor="rgba(255,255,255,0.7)"
        textColor={COLORS.white}
        label="Sign in with Google"
        onPress={() => handleSocial("Google")}
      />
      <SocialButton
        icon="logo-apple"
        iconColor={COLORS.textDark}
        backgroundColor="white"
        textColor={COLORS.textDark}
        label="Sign in with Apple"
        onPress={() => handleSocial("Apple")}
      />
      <Pressable
        onPress={onUseEmail}
        hitSlop={10}
        accessibilityRole="button"
        style={styles.otherOptions}
      >
        <Text style={styles.otherOptionsText}>Other options</Text>
      </Pressable>
    </FadeInUp>
  );
}

function LegalFooter({ bottomInset }: { bottomInset: number }) {
  return (
    <LinearGradient
      colors={FOOTER_GRADIENT}
      style={[styles.footer, { paddingBottom: Math.max(bottomInset, 16) + 8 }]}
    >
      <Text style={styles.legal}>
        By continuing you agree to the{" "}
        <Text
          style={styles.legalLink}
          onPress={() => openUrl(LEGAL_URLS.terms)}
        >
          Terms of Service
        </Text>{" "}
        and{" "}
        <Text
          style={styles.legalLink}
          onPress={() => openUrl(LEGAL_URLS.privacy)}
        >
          Privacy Policy
        </Text>
      </Text>
    </LinearGradient>
  );
}

function EmailSignInForm({ onBack }: { onBack: () => void }) {
  const { signIn } = useAuth();
  const [serverError, setServerError] = useState("");

  const handleSubmit = async (
    { email, password }: LoginValues,
    { setSubmitting }: FormikHelpers<LoginValues>,
  ) => {
    setServerError("");
    try {
      await signIn(email, password);
    } catch (error) {
      setServerError(
        (error as { message?: string })?.message ?? "Something went wrong",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FadeInUp>
      <Pressable
        onPress={onBack}
        hitSlop={10}
        accessibilityRole="button"
        style={styles.backRow}
      >
        <Ionicons name="chevron-back" size={18} color={COLORS.textSoft} />
        <Text style={styles.backText}>Other sign-in options</Text>
      </Pressable>

      <Formik
        initialValues={INITIAL_VALUES}
        validationSchema={loginSchema}
        onSubmit={handleSubmit}
      >
        {({ handleSubmit: submit, isSubmitting }) => (
          <View>
            <FormikFloatingInput
              name="email"
              label="Email"
              icon="mail-outline"
              placeholder="you@company.com"
              keyboardType="email-address"
              autoComplete="email"
            />
            <FormikFloatingInput
              name="password"
              label="Password"
              icon="lock-closed-outline"
              placeholder="••••••••"
              isPassword
              autoComplete="password"
            />

            {!!serverError && <Text style={styles.error}>{serverError}</Text>}

            <RippleButton
              onPress={() => submit()}
              disabled={isSubmitting}
              backgroundColor={COLORS.primary}
              rippleColor="rgba(255,255,255,0.3)"
              accessibilityLabel="Sign in"
            >
              {isSubmitting ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.submitLabel}>Sign In</Text>
              )}
            </RippleButton>
          </View>
        )}
      </Formik>
    </FadeInUp>
  );
}

// ============================================================
// Screen
// ============================================================

export default function LoginScreen() {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [showEmail, setShowEmail] = useState(false);
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_800ExtraBold,
  });

  return (
    <View style={styles.screen}>
      <VideoBackground source={BG_VIDEO} />

      <Layout
        scroll
        keyboardAvoiding
        edges={[]}
        padded={false}
        // Don't stay stuck on the skeleton if a font fails to load
        loading={!fontsLoaded && !fontError}
        skeletonTone="dark"
        statusBarStyle="light"
        className="bg-transparent"
      >
        <MotiView
          animate={{ minHeight: height * (showEmail ? 0.3 : 0.5) }}
          transition={{ type: "timing", duration: 350 }}
          style={styles.flex}
        >
          <BrandBadge top={insets.top + 12} />
          <View style={styles.hero}>
            <Title scale={showEmail ? 0.6 : 1} />
            {!showEmail && <Text style={styles.subtitle}>{COPY.subtitle}</Text>}
          </View>
        </MotiView>

        <View
          style={[
            styles.actions,
            // The footer handles the bottom inset when it's visible
            showEmail && { paddingBottom: Math.max(insets.bottom, 16) + 8 },
          ]}
        >
          {showEmail ? (
            <EmailSignInForm onBack={() => setShowEmail(false)} />
          ) : (
            <SignInOptions onUseEmail={() => setShowEmail(true)} />
          )}
        </View>

        {!showEmail && <LegalFooter bottomInset={insets.bottom} />}
      </Layout>
    </View>
  );
}

// ============================================================
// Styles
// ============================================================

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: COLORS.background },
  background: { position: "absolute", top: 0, left: 0 },
  dim: { backgroundColor: `rgba(10,4,32,${VIDEO_DIM})` },

  brandRow: {
    position: "absolute",
    left: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  brandIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
  },
  brandText: {
    marginLeft: 10,
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    letterSpacing: 2,
    color: COLORS.white,
  },

  hero: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  titleBlock: { alignItems: "center" },
  title: {
    fontFamily: FONTS.extraBold,
    color: COLORS.white,
    textAlign: "center",
    includeFontPadding: false,
  },
  subtitle: {
    marginTop: 14,
    fontFamily: FONTS.regular,
    fontSize: 16,
    color: COLORS.textSoft,
    textAlign: "center",
  },

  actions: { paddingHorizontal: 20, paddingTop: 8 },
  buttonWrapper: { marginBottom: 12 },
  button: { height: 56, borderRadius: 28, overflow: "hidden" },
  buttonContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: { opacity: 0.7 },
  socialLabel: {
    marginLeft: 12,
    fontFamily: FONTS.semiBold,
    fontSize: 15,
    color: COLORS.textDark,
  },
  submitLabel: {
    fontFamily: FONTS.semiBold,
    fontSize: 15,
    color: COLORS.white,
  },
  otherOptions: { alignItems: "center", paddingVertical: 12 },
  otherOptionsText: {
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    color: COLORS.textSoft,
  },
  footer: { paddingTop: 24, paddingHorizontal: 44 },
  legal: {
    textAlign: "center",
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSoft,
  },
  legalLink: { fontFamily: FONTS.semiBold, color: COLORS.white },
  backRow: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  backText: {
    marginLeft: 4,
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textSoft,
  },
  error: {
    marginBottom: 12,
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.error,
  },
});
