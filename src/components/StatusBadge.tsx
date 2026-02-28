import React, { memo } from 'react';
import { CourseStatus, DriverStatus } from '../types';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, BorderRadius, Typography, Spacing } from '../theme';

type StatusValue = CourseStatus | DriverStatus | 'valide' | 'invalide' | 'en_attente' | 'pending' | 'validated' | 'invalid';

interface StatusBadgeProps {
    status: StatusValue;
    size?: 'sm' | 'md';
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
    [CourseStatus.DISPONIBLE]: { label: 'Disponible', color: Colors.success, bg: Colors.successSurface },
    [CourseStatus.EN_COURS]: { label: 'En cours', color: Colors.info, bg: Colors.infoSurface },
    [CourseStatus.TERMINEE]: { label: 'Terminée', color: '#A78BFA', bg: 'rgba(167,139,250,0.15)' },
    [CourseStatus.REFUSEE]: { label: 'Refusée', color: Colors.danger, bg: Colors.dangerSurface },
    [DriverStatus.ACTIF]: { label: 'Actif', color: Colors.success, bg: Colors.successSurface },
    [DriverStatus.DESACTIVE]: { label: 'Désactivé', color: Colors.danger, bg: Colors.dangerSurface },
    valide: { label: 'Validé', color: Colors.success, bg: Colors.successSurface },
    invalide: { label: 'Invalide', color: Colors.danger, bg: Colors.dangerSurface },
    en_attente: { label: 'En attente', color: Colors.warning, bg: Colors.warningSurface },
    pending: { label: 'En attente', color: Colors.warning, bg: Colors.warningSurface },
    validated: { label: 'Validé', color: Colors.success, bg: Colors.successSurface },
    invalid: { label: 'Invalide', color: Colors.danger, bg: Colors.dangerSurface },
};

const StatusBadge = memo<StatusBadgeProps>(({ status, size = 'md' }) => {
    const config = STATUS_CONFIG[status] ?? {
        label: status,
        color: Colors.textSecondary,
        bg: Colors.border,
    };

    return (
        <View style={[styles.badge, { backgroundColor: config.bg }, size === 'sm' && styles.badgeSm]}>
            <View style={[styles.dot, { backgroundColor: config.color }]} />
            <Text style={[styles.label, { color: config.color }, size === 'sm' && styles.labelSm]}>
                {config.label}
            </Text>
        </View>
    );
});

StatusBadge.displayName = 'StatusBadge';
export default StatusBadge;

const styles = StyleSheet.create({
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
        borderRadius: BorderRadius.full,
        alignSelf: 'flex-start',
    },
    badgeSm: {
        paddingHorizontal: 6,
        paddingVertical: 2,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    label: {
        ...Typography.captionMedium,
    },
    labelSm: {
        ...Typography.micro,
    },
});
