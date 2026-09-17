import React, { Component } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  SafeAreaView, StatusBar, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../../constants/theme';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an unhandled error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleRestart = () => {
    this.setState({ hasError: false, error: null, errorInfo: null, showDetails: false });
  };

  toggleDetails = () => {
    this.setState(prev => ({ showDetails: !prev.showDetails }));
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { error, errorInfo, showDetails } = this.state;
    const errorMessage = error?.message || error?.toString() || 'Unknown application error';

    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={THEME.background} />
        <View style={styles.content}>
          {/* Icon Header */}
          <View style={styles.iconCircle}>
            <Ionicons name="warning-outline" size={44} color={THEME.orange} />
          </View>

          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.subtitle}>
            An unexpected error occurred. Don't worry, your training logs and workout history are safely stored in your database.
          </Text>

          {/* Action Buttons */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={this.handleRestart}
              activeOpacity={0.8}
            >
              <Ionicons name="refresh" size={18} color={THEME.background} />
              <Text style={styles.primaryBtnText}>Reload App</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={this.toggleDetails}
              activeOpacity={0.7}
            >
              <Ionicons
                name={showDetails ? 'chevron-up' : 'bug-outline'}
                size={16}
                color={THEME.textSecondary}
              />
              <Text style={styles.secondaryBtnText}>
                {showDetails ? 'Hide Diagnostics' : 'View Diagnostics'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Diagnostics Drawer */}
          {showDetails && (
            <View style={styles.detailsCard}>
              <Text style={styles.detailsTitle}>Error Details:</Text>
              <ScrollView style={styles.detailsScroll} nestedScrollEnabled>
                <Text style={styles.errorText}>{errorMessage}</Text>
                {errorInfo?.componentStack && (
                  <Text style={styles.stackText}>{errorInfo.componentStack.trim()}</Text>
                )}
              </ScrollView>
            </View>
          )}
        </View>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: THEME.orange + '1a',
    borderWidth: 1.5,
    borderColor: THEME.orange + '44',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    ...SHADOWS.md,
  },
  title: {
    color: THEME.text,
    fontSize: FONTS.xl,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  subtitle: {
    color: THEME.textSecondary,
    fontSize: FONTS.sm,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    maxWidth: 380,
  },
  actions: {
    width: '100%',
    maxWidth: 320,
    gap: SPACING.sm,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: THEME.neon,
    paddingVertical: 14,
    borderRadius: RADII.md,
    ...SHADOWS.sm,
  },
  primaryBtnText: {
    color: THEME.background,
    fontSize: FONTS.md,
    fontWeight: '700',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: THEME.surface,
    paddingVertical: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  secondaryBtnText: {
    color: THEME.textSecondary,
    fontSize: FONTS.sm,
    fontWeight: '600',
  },
  detailsCard: {
    width: '100%',
    maxWidth: 360,
    marginTop: SPACING.lg,
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.border,
    maxHeight: 180,
  },
  detailsTitle: {
    color: THEME.orange,
    fontSize: FONTS.xs,
    fontWeight: '700',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  detailsScroll: {
    flex: 1,
  },
  errorText: {
    color: THEME.text,
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginBottom: 6,
  },
  stackText: {
    color: THEME.textMuted,
    fontSize: 10,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    lineHeight: 14,
  },
});
