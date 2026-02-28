import React, { memo, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Course, DeliveryType } from '../types';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme';
import StatusBadge from './StatusBadge';

interface CourseCardProps {
    course: Course;
    onPress: (id: string) => void;
}

const DELIVERY_ICONS: Record<DeliveryType, keyof typeof Ionicons.glyphMap> = {
    [DeliveryType.COLIS]: 'cube-outline',
    [DeliveryType.NOURRITURE]: 'fast-food-outline',
    [DeliveryType.DOCUMENTS]: 'document-text-outline',
    [DeliveryType.PRESSING]: 'shirt-outline',
};

const DELIVERY_COLORS: Record<DeliveryType, string> = {
    [DeliveryType.COLIS]: Colors.primary,
    [DeliveryType.NOURRITURE]: '#F59E0B',
    [DeliveryType.DOCUMENTS]: Colors.info,
    [DeliveryType.PRESSING]: '#A78BFA',
};

const formatTime = (iso?: string) => {
    if (!iso) return '—';
    const d = new Date(iso);
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
};

const CourseCard = memo<CourseCardProps>(({ course, onPress }) => {
    const handlePress = useCallback(() => onPress(course.id), [course.id, onPress]);
    const iconColor = DELIVERY_COLORS[course.type];

    return (
        <TouchableOpacity style={styles.card} onPress={handlePress} activeOpacity={0.8}>
            {/* Header */}
            <View style={styles.header}>
                <View style={[styles.iconBadge, { backgroundColor: `${iconColor}20` }]}>
                    <Ionicons name={DELIVERY_ICONS[course.type]} size={18} color={iconColor} />
                </View>
                <View style={styles.headerInfo}>
                    <Text style={styles.courseId}>#{course.id.toUpperCase()}</Text>
                    <Text style={[styles.type, { color: iconColor }]}>{course.type}</Text>
                </View>
                <StatusBadge status={course.status} size="sm" />
            </View>

            {/* Route */}
            <View style={styles.route}>
                <View style={styles.routeRow}>
                    <View style={[styles.routeDot, { backgroundColor: Colors.success }]} />
                    <Text style={styles.routeText} numberOfLines={1}>{course.pickupAddress.quartier}</Text>
                    <Text style={styles.routeStreet} numberOfLines={1}>{course.pickupAddress.street}</Text>
                </View>
                <View style={styles.routeLine} />
                <View style={styles.routeRow}>
                    <View style={[styles.routeDot, { backgroundColor: Colors.danger }]} />
                    <Text style={styles.routeText} numberOfLines={1}>{course.dropoffAddress.quartier}</Text>
                    <Text style={styles.routeStreet} numberOfLines={1}>{course.dropoffAddress.street}</Text>
                </View>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
                <View style={styles.footerItem}>
                    <Ionicons name="cash-outline" size={12} color={Colors.success} />
                    <Text style={[styles.footerValue, { color: Colors.success }]}>
                        {course.price.toLocaleString()} F
                    </Text>
                </View>
                <View style={styles.footerItem}>
                    <Ionicons name="map-outline" size={12} color={Colors.textTertiary} />
                    <Text style={styles.footerLabel}>{course.distance} km</Text>
                </View>
                <View style={styles.footerItem}>
                    <Ionicons name="time-outline" size={12} color={Colors.textTertiary} />
                    <Text style={styles.footerLabel}>{formatTime(course.createdAt)}</Text>
                </View>
                {course.driverName && (
                    <View style={styles.footerItem}>
                        <Ionicons name="person-outline" size={12} color={Colors.primary} />
                        <Text style={[styles.footerLabel, { color: Colors.primary }]} numberOfLines={1}>
                            {course.driverName.split(' ')[0]}
                        </Text>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
});

CourseCard.displayName = 'CourseCard';
export default CourseCard;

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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        marginBottom: Spacing.md,
    },
    iconBadge: {
        width: 40,
        height: 40,
        borderRadius: BorderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerInfo: {
        flex: 1,
    },
    courseId: {
        ...Typography.captionMedium,
        color: Colors.textTertiary,
    },
    type: {
        ...Typography.bodySemiBold,
        textTransform: 'capitalize',
    },
    route: {
        backgroundColor: Colors.surfaceElevated,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        marginBottom: Spacing.md,
        gap: 4,
    },
    routeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    routeDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    routeText: {
        ...Typography.captionMedium,
        color: Colors.textPrimary,
        width: 70,
    },
    routeStreet: {
        ...Typography.caption,
        color: Colors.textSecondary,
        flex: 1,
    },
    routeLine: {
        width: 2,
        height: 12,
        backgroundColor: Colors.border,
        marginLeft: 3,
        marginVertical: 2,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        flexWrap: 'wrap',
    },
    footerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },
    footerValue: {
        ...Typography.captionMedium,
    },
    footerLabel: {
        ...Typography.caption,
        color: Colors.textTertiary,
    },
});
