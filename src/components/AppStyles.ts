import { StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { theme } from '../theme/ThemeProvider';

const { colors, spacing, radii } = theme;

export const appStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screenContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  cardSubtext: {
    fontSize: 15,
    color: colors.mutedText,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
  },
  sectionSubtitle: {
    fontSize: 15,
    color: colors.mutedText,
    marginBottom: spacing.lg,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 999,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  outlineButton: {
    borderWidth: 2,
    borderColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  outlineButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  ghostButton: {
    paddingVertical: 12,
    alignItems: 'center' as const,
  },
  ghostButtonText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: spacing.md,
    backgroundColor: colors.background,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.mutedText,
    marginBottom: spacing.sm,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
    alignSelf: 'flex-start' as const,
  },
  badgeSuccess: { backgroundColor: colors.success },
  badgeWarning: { backgroundColor: colors.warning },
  badgeError: { backgroundColor: colors.error },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    paddingVertical: spacing.xl,
    alignItems: 'center' as const,
  },
  emptyStateText: {
    fontSize: 15,
    color: colors.mutedText,
    textAlign: 'center' as const,
  },
});

export const cardStyle = (extra?: ViewStyle): ViewStyle => ({ ...appStyles.card, ...extra });
export const primaryButtonStyle = (extra?: ViewStyle): ViewStyle => ({ ...appStyles.primaryButton, ...extra });
