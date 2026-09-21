import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { THEME, FONTS, SPACING, SHADOWS, RADII } from '../constants/theme';

export default function ConfirmModal({
  visible,
  onClose,
  onConfirm,
  onRequestClose,
  title = 'Are you sure?',
  subtitle = 'This action cannot be undone.',
  icon = 'warning',
  iconColor = THEME.accent,
  items = [],
  children = null,
  confirmText = 'Confirm',
  confirmIcon = 'trash-outline',
  confirmColor = THEME.accent,
  confirmTextColor,
  cancelText = 'Cancel',
  isDestructive = true,
  singleButton = false,
  type = 'danger',
}) {
  const [loading, setLoading] = useState(false);

  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setLoading(false);
      if (type === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else if (type === 'warning') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      } else if (type === 'info') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }

      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 7,
          tension: 70,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.85,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, type]);

  async function handleConfirm() {
    if (loading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    try {
      await onConfirm?.();
    } catch (e) {
      console.error('Confirm error:', e);
    } finally {
      setLoading(false);
    }
  }

  function handleCancel() {
    if (loading) return;
    Haptics.selectionAsync();
    onClose?.();
  }

  const isSingle = singleButton || !cancelText;
  const resolvedTextColor = confirmTextColor || (confirmColor === THEME.neon ? THEME.background : '#ffffff');
  const resolvedBorder = isDestructive ? THEME.accent + '44' : (iconColor ? iconColor + '44' : THEME.border);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onRequestClose || handleCancel}
      statusBarTranslucent
    >
      <Animated.View style={[styles.overlay, { opacity: opacityAnim }]}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={handleCancel}
        />

        <Animated.View
          style={[
            styles.card,
            {
              transform: [{ scale: scaleAnim }],
              borderColor: resolvedBorder,
            },
          ]}
        >
          {/* Glowing Icon Badge */}
          <View
            style={[
              styles.iconWrapper,
              {
                backgroundColor: iconColor + '18',
                borderColor: iconColor + '44',
              },
            ]}
          >
            <Ionicons name={icon} size={32} color={iconColor} />
          </View>

          {/* Title & Subtitle */}
          <Text style={styles.title}>{title}</Text>
          {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}

          {/* Impact list if provided */}
          {items.length > 0 && (
            <View style={styles.itemsCard}>
              <Text style={styles.itemsHeader}>What will be permanently deleted:</Text>
              {items.map((item, idx) => (
                <View key={idx} style={styles.itemRow}>
                  <Ionicons name="close-circle" size={15} color={THEME.accent} style={{ marginTop: 2 }} />
                  <Text style={styles.itemText}>{item}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Custom rich children if provided */}
          {children}

          {/* Action Buttons */}
          <View style={styles.btnRow}>
            {!isSingle && (
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={handleCancel}
                disabled={loading}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelBtnText}>{cancelText}</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[
                styles.confirmBtn,
                isSingle ? { flex: 1 } : { flex: 1.3 },
                { backgroundColor: confirmColor },
                loading && { opacity: 0.7 },
              ]}
              onPress={handleConfirm}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator size="small" color={resolvedTextColor} />
              ) : (
                <>
                  {confirmIcon && (
                    <Ionicons name={confirmIcon} size={18} color={resolvedTextColor} style={{ marginRight: 6 }} />
                  )}
                  <Text style={[styles.confirmBtnText, { color: resolvedTextColor }]}>{confirmText}</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: THEME.panel,
    borderRadius: RADII.xl,
    padding: SPACING.lg,
    borderWidth: 1.5,
    alignItems: 'center',
    ...SHADOWS.lg,
  },
  iconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONTS.xl,
    fontWeight: '800',
    color: THEME.text,
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: FONTS.sm,
    color: THEME.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: SPACING.md,
  },
  itemsCard: {
    width: '100%',
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 12,
    marginBottom: SPACING.lg,
  },
  itemsHeader: {
    fontSize: FONTS.xs,
    fontWeight: '700',
    color: THEME.accent,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginVertical: 3,
  },
  itemText: {
    fontSize: FONTS.xs + 1,
    color: THEME.text,
    flex: 1,
    lineHeight: 18,
  },
  btnRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: RADII.md,
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: FONTS.sm,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  confirmBtn: {
    flex: 1.3,
    flexDirection: 'row',
    paddingVertical: 14,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  confirmBtnText: {
    fontSize: FONTS.sm,
    fontWeight: '700',
    color: '#ffffff',
  },
});
