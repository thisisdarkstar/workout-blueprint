import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
  Easing,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS, SPACING, RADII } from '../../constants/theme';
import AppIcon from '../AppIcon';

const { width, height } = Dimensions.get('window');

const MOTIVATIONAL_QUOTES = [
  {
    quote: "Discipline is choosing between what you want now and what you want most.",
    author: "Consistency First",
  },
  {
    quote: "The pain of discipline weighs ounces; the pain of regret weighs tons.",
    author: "Daily Standard",
  },
  {
    quote: "Today's effort is tomorrow's baseline. Own every single set.",
    author: "Progressive Overload",
  },
  {
    quote: "Consistency beats intensity every single time. Show up for yourself.",
    author: "Iron Mindset",
  },
  {
    quote: "Small daily victories compound into legendary transformations.",
    author: "Discipline & Growth",
  },
  {
    quote: "You don't have to be extreme, just relentlessly consistent.",
    author: "Blueprint Habit",
  },
  {
    quote: "Your body can stand almost anything. It's your mind you have to convince.",
    author: "Mental Fortitude",
  },
  {
    quote: "Action creates motivation, not the other way around. Step up and execute.",
    author: "Power of Action",
  },
  {
    quote: "The heavy days build character; the easy days build habits. Never quit.",
    author: "Resilience",
  },
  {
    quote: "Success isn't given. It's earned in the gym, one rep at a time.",
    author: "Earned Not Given",
  },
  {
    quote: "When you feel like stopping, remember why you started.",
    author: "Unstoppable Drive",
  },
  {
    quote: "Suffer the sweat today, or suffer the stagnation tomorrow.",
    author: "Relentless Focus",
  },
  {
    quote: "Strength does not come from physical capacity. It comes from an indomitable will.",
    author: "Pure Willpower",
  },
  {
    quote: "Don't count the days, make the days count. Progress is a daily choice.",
    author: "Daily Grind",
  },
  {
    quote: "You are one workout away from a completely transformed mindset.",
    author: "Transform Today",
  },
];

export default function AnimatedSplashScreen({ onFinish }) {
  const [selectedQuote] = useState(() => {
    const randomIndex = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length);
    return MOTIVATIONAL_QUOTES[randomIndex];
  });

  // Animation drivers
  const containerOpacity = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(0.88)).current;
  const pulseRing = useRef(new Animated.Value(1)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 1. Logo Spring Entrance
    Animated.spring(logoScale, {
      toValue: 1,
      friction: 5,
      tension: 40,
      useNativeDriver: true,
    }).start();

    // 2. Continuous Ring Pulse Loop
    const pulseAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseRing, {
          toValue: 1.22,
          duration: 1100,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseRing, {
          toValue: 1,
          duration: 1100,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    pulseAnim.start();

    // 3. Progress Bar Animation
    Animated.timing(progressWidth, {
      toValue: 1,
      duration: 2500,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: false,
    }).start();

    // Auto-fade out after 2.7s
    const timer = setTimeout(() => {
      handleDismiss();
    }, 2700);

    return () => {
      clearTimeout(timer);
      pulseAnim.stop();
    };
  }, []);

  function handleDismiss() {
    Animated.timing(containerOpacity, {
      toValue: 0,
      duration: 350,
      easing: Easing.ease,
      useNativeDriver: true,
    }).start(() => {
      onFinish?.();
    });
  }

  const progressInterpolate = progressWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View style={[styles.container, { opacity: containerOpacity }]}>
      <TouchableOpacity
        style={styles.touchOverlay}
        activeOpacity={1}
        onPress={handleDismiss}
      >
        {/* Ambient background glow */}
        <View style={styles.glowAuraTop} />
        <View style={styles.glowAuraBottom} />

        <View style={styles.contentWrap}>
          {/* Logo with pulsing ring */}
          <View style={styles.iconContainer}>
            <Animated.View
              style={[
                styles.pulseRing,
                {
                  transform: [{ scale: pulseRing }],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.iconBadge,
                {
                  transform: [{ scale: logoScale }],
                },
              ]}
            >
              <AppIcon size={76} color={THEME.neon} />
            </Animated.View>
          </View>

          {/* App Title & Subtitle */}
          <View style={styles.textWrap}>
            <View style={styles.titleRow}>
              <Text style={styles.titlePrimary}>WORKOUT</Text>
              <Text style={styles.titleAccent}> BLUEPRINT</Text>
            </View>
            <Text style={styles.tagline}>PRECISION TRAINING & DISCIPLINE</Text>
          </View>

          {/* Motivational Quote Card */}
          <View style={styles.quoteCard}>
            <View style={styles.quoteHeader}>
              <Ionicons name="sparkles" size={14} color={THEME.neon} />
              <Text style={styles.quoteLabel}>DAILY MOTIVATION</Text>
            </View>
            <Text style={styles.quoteBody}>"{selectedQuote.quote}"</Text>
            <Text style={styles.quoteAuthor}>— {selectedQuote.author}</Text>
          </View>
        </View>

        {/* Footer Progress & Skip Hint */}
        <View style={styles.footerWrap}>
          <View style={styles.progressBarTrack}>
            <Animated.View
              style={[
                styles.progressBarFill,
                { width: progressInterpolate },
              ]}
            />
          </View>
          <Text style={styles.tapToContinueText}>Tap anywhere to enter</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 99999,
    backgroundColor: '#0a0e17',
  },
  touchOverlay: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: height * 0.08,
    paddingHorizontal: SPACING.lg,
  },
  glowAuraTop: {
    position: 'absolute',
    top: -height * 0.1,
    left: width * 0.2,
    width: width * 0.6,
    height: width * 0.6,
    borderRadius: width * 0.3,
    backgroundColor: THEME.neon + '12',
  },
  glowAuraBottom: {
    position: 'absolute',
    bottom: -height * 0.1,
    right: width * 0.15,
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: width * 0.35,
    backgroundColor: THEME.cyan + '10',
  },
  contentWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 120,
    height: 120,
    marginBottom: SPACING.lg,
  },
  pulseRing: {
    position: 'absolute',
    width: 116,
    height: 116,
    borderRadius: 58,
    borderWidth: 1.5,
    borderColor: THEME.neon + '44',
  },
  iconBadge: {
    width: 100,
    height: 100,
    borderRadius: 24,
    backgroundColor: '#111726',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: THEME.neon + '88',
    elevation: 8,
    shadowColor: THEME.neon,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
  },
  textWrap: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titlePrimary: {
    color: '#FFFFFF',
    fontSize: FONTS.xxl,
    fontWeight: '900',
    letterSpacing: 2,
  },
  titleAccent: {
    color: THEME.neon,
    fontSize: FONTS.xxl,
    fontWeight: '900',
    letterSpacing: 2,
  },
  tagline: {
    color: THEME.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 3,
    marginTop: 6,
  },
  quoteCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#141b2a',
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: THEME.neon + '33',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md + 2,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  quoteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  quoteLabel: {
    color: THEME.neon,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  quoteBody: {
    color: THEME.text,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 21,
    fontStyle: 'italic',
  },
  quoteAuthor: {
    color: THEME.textMuted,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 8,
    letterSpacing: 0.5,
  },
  footerWrap: {
    width: '100%',
    maxWidth: 240,
    alignItems: 'center',
  },
  progressBarTrack: {
    width: '100%',
    height: 3,
    backgroundColor: '#1e283b',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: THEME.neon,
    borderRadius: 2,
  },
  tapToContinueText: {
    color: THEME.textMuted,
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
});
