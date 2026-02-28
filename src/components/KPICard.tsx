import React, { memo } from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme';

interface KPICardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: keyof typeof Ionicons.glyphMap;
    gradient: readonly [string, string];
    iconColor?: string;
    valueColor?: string;
    trend?: 'up' | 'down' | 'neutral';
    trendValue?: string;
    style?: StyleProp<ViewStyle>;
}

const KPICard = memo<KPICardProps>(
    ({
        title,
        value,
        subtitle,
        icon,
        gradient,
        iconColor = Colors.textPrimary,
        valueColor = Colors.textPrimary,
        trend,
        trendValue,
        style,
    }) => {
        const trendColor =
            trend === 'up' ? Colors.success : trend === 'down' ? Colors.danger : Colors.textSecondary;
        const trendIcon =
            trend === 'up' ? 'trending-up' : trend === 'down' ? 'trending-down' : 'remove';

        return (
            <LinearGradient colors={gradient} style={[styles.card, style]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                <View style={styles.header}>
                    <View style={styles.iconWrapper}>
                        <Ionicons name={icon} size={20} color={iconColor} />
                    </View>
                    {trend && trendValue && (
                        <View style={[styles.trendBadge, { backgroundColor: `${trendColor}22` }]}>
                            <Ionicons name={trendIcon as any} size={11} color={trendColor} />
                            <Text style={[styles.trendText, { color: trendColor }]}>{trendValue}</Text>
                        </View>
                    )}
                </View>
                <Text style={[styles.value, { color: valueColor }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                    {value}
                </Text>
                <Text style={styles.title} numberOfLines={2}>
                    {title}
                </Text>
                {subtitle && (
                    <Text style={styles.subtitle} numberOfLines={2}>
                        {subtitle}
                    </Text>
                )}
            </LinearGradient>
        );
    }
);

KPICard.displayName = 'KPICard';
export default KPICard;

const styles = StyleSheet.create({
    card: {
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        minHeight: 120,
        overflow: 'hidden',
        ...Shadows.md,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    iconWrapper: {
        width: 36,
        height: 36,
        borderRadius: BorderRadius.sm,
        backgroundColor: 'rgba(255,255,255,0.12)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    trendBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: BorderRadius.full,
    },
    trendText: {
        ...Typography.micro,
    },
    value: {
        ...Typography.h2,
        marginBottom: 2,
        flexShrink: 1,
    },
    title: {
        ...Typography.captionMedium,
        color: Colors.textSecondary,
        flexShrink: 1,
    },
    subtitle: {
        ...Typography.micro,
        color: Colors.textTertiary,
        marginTop: 2,
        flexShrink: 1,
    },
});
