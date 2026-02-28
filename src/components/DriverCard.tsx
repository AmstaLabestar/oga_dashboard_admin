import React, { memo, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Driver, DriverStatus, VehicleType } from '../types';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme';
import StatusBadge from './StatusBadge';

interface DriverCardProps {
    driver: Driver;
    onToggle: (id: string) => void;
    onPress: (id: string) => void;
}

const VEHICLE_ICONS: Record<VehicleType, keyof typeof Ionicons.glyphMap> = {
    [VehicleType.MOTO]: 'bicycle',
    [VehicleType.VOITURE]: 'car',
    [VehicleType.VELO]: 'bicycle-outline',
    [VehicleType.SCOOTER]: 'bicycle',
};

const DriverCard = memo<DriverCardProps>(({ driver, onToggle, onPress }) => {
    const handleToggle = useCallback(() => onToggle(driver.id), [driver.id, onToggle]);
    const handlePress = useCallback(() => onPress(driver.id), [driver.id, onPress]);

    const isActive = driver.status === DriverStatus.ACTIF;

    return (
        <TouchableOpacity style={styles.card} onPress={handlePress} activeOpacity={0.8}>
            {/* Avatar + Info */}
            <View style={styles.row}>
                <View style={[styles.avatar, { backgroundColor: isActive ? Colors.primarySurface : Colors.border }]}>
                    <Text style={[styles.avatarText, { color: isActive ? Colors.primary : Colors.textTertiary }]}>
                        {driver.name.charAt(0)}
                    </Text>
                </View>

                <View style={styles.info}>
                    <View style={styles.nameRow}>
                        <Text style={styles.name} numberOfLines={1}>{driver.name}</Text>
                        <StatusBadge status={driver.status} size="sm" />
                    </View>
                    <Text style={styles.phone}>{driver.phone}</Text>
                    <View style={styles.meta}>
                        <Ionicons name={VEHICLE_ICONS[driver.vehicleType]} size={12} color={Colors.textTertiary} />
                        <Text style={styles.metaText}>{driver.vehicleType}</Text>
                        <Text style={styles.dot}>·</Text>
                        <Ionicons name="location-outline" size={12} color={Colors.textTertiary} />
                        <Text style={styles.metaText}>{driver.zone}</Text>
                    </View>
                </View>
            </View>

            {/* Stats Row */}
            <View style={styles.statsRow}>
                <View style={styles.stat}>
                    <Text style={styles.statValue}>{driver.totalCourses}</Text>
                    <Text style={styles.statLabel}>Courses</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.stat}>
                    <View style={styles.ratingRow}>
                        <Ionicons name="star" size={11} color="#F59E0B" />
                        <Text style={styles.statValue}>{driver.rating.toFixed(1)}</Text>
                    </View>
                    <Text style={styles.statLabel}>Rating</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.stat}>
                    <Text style={styles.statValue}>{driver.activeCourseId ? '1' : '0'}</Text>
                    <Text style={styles.statLabel}>En cours</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.stat}>
                    <Text style={[styles.statValue, { color: Colors.success }]}>
                        {(driver.walletBalance / 1000).toFixed(1)}k
                    </Text>
                    <Text style={styles.statLabel}>Wallet</Text>
                </View>
            </View>

            {/* Toggle Button */}
            <TouchableOpacity
                style={[
                    styles.toggleBtn,
                    { backgroundColor: isActive ? Colors.dangerSurface : Colors.successSurface },
                ]}
                onPress={handleToggle}
                activeOpacity={0.8}
            >
                <Ionicons
                    name={isActive ? 'pause-circle-outline' : 'play-circle-outline'}
                    size={15}
                    color={isActive ? Colors.danger : Colors.success}
                />
                <Text style={[styles.toggleText, { color: isActive ? Colors.danger : Colors.success }]}>
                    {isActive ? 'Désactiver' : 'Activer'}
                </Text>
            </TouchableOpacity>
        </TouchableOpacity>
    );
});

DriverCard.displayName = 'DriverCard';
export default DriverCard;

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        marginHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
        borderWidth: 1,
        borderColor: Colors.border,
        ...Shadows.sm,
    },
    row: {
        flexDirection: 'row',
        gap: Spacing.md,
        marginBottom: Spacing.md,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: BorderRadius.full,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 20,
        fontWeight: '700',
    },
    info: {
        flex: 1,
        gap: 3,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: Spacing.sm,
    },
    name: {
        ...Typography.h4,
        color: Colors.textPrimary,
        flex: 1,
    },
    phone: {
        ...Typography.caption,
        color: Colors.textSecondary,
    },
    meta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metaText: {
        ...Typography.micro,
        color: Colors.textTertiary,
        textTransform: 'capitalize',
    },
    dot: {
        color: Colors.textTertiary,
        fontSize: 10,
    },
    statsRow: {
        flexDirection: 'row',
        backgroundColor: Colors.surfaceElevated,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        marginBottom: Spacing.md,
    },
    stat: {
        flex: 1,
        alignItems: 'center',
        gap: 2,
    },
    statDivider: {
        width: 1,
        backgroundColor: Colors.border,
        marginHorizontal: Spacing.xs,
    },
    statValue: {
        ...Typography.bodySemiBold,
        color: Colors.textPrimary,
    },
    statLabel: {
        ...Typography.micro,
        color: Colors.textTertiary,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    toggleBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.xs,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.md,
    },
    toggleText: {
        ...Typography.captionMedium,
    },
});
