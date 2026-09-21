import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { BackHandler, Platform, ToastAndroid } from 'react-native';
import ConfirmModal from '../ConfirmModal';
import { THEME } from '../../constants/theme';

/**
 * ExitConfirmProvider
 * ────────────────────────────────────────────────────────────────────────────
 * Single authoritative Android hardware-back handler for the whole app.
 *
 * UX flow on a root screen (Main tabs, Onboarding step 0):
 *   1) First hardware back  → show a Toast ("Press back again to exit"),
 *                             start a 2 s window, do NOT show the modal.
 *   2) Second hardware back
 *      (within the 2 s window) → show the exit confirmation modal.
 *   3) With the modal open, hardware back
 *      → dismiss the modal (standard Android convention).
 *      Tapping "Exit" is the only path that terminates the app; "Stay",
 *      backdrop tap, and hardware back all just close the modal.
 *
 * On a pushed screen (Settings, PlanEditor) hardware back falls through to
 * the native stack so it pops the screen normally.
 *
 * Important RN caveat — https://reactnative.dev/docs/backhandler
 *   "If your app shows an opened Modal, BackHandler will not publish any
 *    events." Once the modal is visible, hardware back is delivered to
 *    `Modal.onRequestClose`, not to our BackHandler subscriber. We wire that
 *    to `cancel()` so back closes the modal without exiting.
 *
 * BackHandler API note — RN 0.65+ deprecated `removeEventListener`. The
 * correct pattern for RN 0.74.5 is to call `remove()` on the subscription
 * object returned from `addEventListener`. This provider uses that pattern.
 */

const DOUBLE_BACK_WINDOW_MS = 2000;

const ExitConfirmContext = createContext(null);

export function useExitConfirm() {
  const ctx = useContext(ExitConfirmContext);
  if (!ctx) {
    // Fail closed — never crash the app because a stray consumer forgot the
    // provider. Return a no-op shim so screens can call the API defensively.
    return {
      request: () => {},
      cancel: () => {},
      confirm: () => BackHandler.exitApp(),
      isVisible: () => false,
    };
  }
  return ctx;
}

export default function ExitConfirmProvider({ navigationRef, children }) {
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);
  const lastBackTimestampRef = useRef(0);

  useEffect(() => {
    visibleRef.current = visible;
    // When the modal closes (for any reason) we treat the double-back gate as
    // reset — the next hardware back should show the toast again, not the
    // modal, so accidental double-backs after a "Stay" don't insta-prompt.
    if (!visible) {
      lastBackTimestampRef.current = 0;
    }
  }, [visible]);

  // Stable API object — safe to include in effect dep arrays.
  const api = useMemo(
    () => ({
      isVisible: () => visibleRef.current,
      request: () => setVisible(true),
      cancel: () => setVisible(false),
      confirm: () => {
        setVisible(false);
        BackHandler.exitApp();
      },
    }),
    []
  );

  // Global hardware back handler. Registered once at mount. Note that RN's
  // BackHandler does not fire while a Modal is open — that path is handled by
  // the modal's `onRequestClose` below.
  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;

    const onBackPress = () => {
      // Let the native stack pop pushed screens (Settings, PlanEditor, etc.).
      const nav = navigationRef?.current;
      if (nav?.isReady?.() && nav.canGoBack?.()) {
        return false;
      }

      // Root screen path — implement the double-back gate.
      const now = Date.now();
      const last = lastBackTimestampRef.current;
      if (last && now - last < DOUBLE_BACK_WINDOW_MS) {
        lastBackTimestampRef.current = 0;
        setVisible(true);
        return true;
      }

      lastBackTimestampRef.current = now;
      ToastAndroid.show('Press back again to exit', ToastAndroid.SHORT);
      return true;
    };

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress
    );
    return () => subscription.remove();
  }, [navigationRef]);

  return (
    <ExitConfirmContext.Provider value={api}>
      {children}
      <ConfirmModal
        visible={visible}
        onClose={api.cancel}
        onConfirm={api.confirm}
        onRequestClose={api.cancel}
        title="Exit App?"
        subtitle="Tap Exit to close Workout Blueprint. Your progress is saved locally on this device."
        icon="log-out-outline"
        iconColor={THEME.accent}
        confirmText="Exit"
        confirmIcon="exit-outline"
        confirmColor={THEME.accent}
        cancelText="Stay"
        isDestructive={false}
        type="warning"
      />
    </ExitConfirmContext.Provider>
  );
}
