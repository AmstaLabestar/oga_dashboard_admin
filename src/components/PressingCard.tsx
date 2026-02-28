import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PressingTicket } from '../types';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme';
import StatusBadge from './StatusBadge';

interface PressingCardProps {
    ticket: PressingTicket;
}

const formatTime = (iso: string) => {
    const d = new Date(iso);
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
};

const PressingCard = memo<PressingCardProps>(({ ticket }) => {
    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <View style={styles.iconBadge}>
                    <Ionicons name="shirt-outline" size={18} color="#A78BFA" />
                </View>
                <View style={styles.headerInfo}>
                    <Text style={styles.pressingName}>{ticket.pressingName}</Text>
                    <Text style={styles.driverName}>{ticket.driverName}</Text>
                </View>
                <StatusBadge status={ticket.status} size="sm" />
            </View>

            {/* Code */}
            <View style={styles.codeRow}>
                <Text style={styles.codeLabel}>Code pressing</Text>
                <View style={styles.codeDisplay}>
                    {ticket.code.split('').map((digit, i) => (
                        <View key={i} style={styles.digitBox}>
                            <Text style={styles.digit}>{digit}</Text>
                        </View>
                    ))}
                </View>
            </View>

            {/* Items */}
            <View style={styles.itemsRow}>
                <Ionicons name="list-outline" size={13} color={Colors.textTertiary} />
                <Text style={styles.itemsText} numberOfLines={2}>{ticket.itemsDescription}</Text>
            </View>

            {/* Footer times */}
            <View style={styles.footer}>
                <View style={styles.footerItem}>
                    <Ionicons name="time-outline" size={12} color={Colors.textTertiary} />
                    <Text style={styles.footerText}>Créé {formatTime(ticket.createdAt)}</Text>
                </View>
                {ticket.validatedAt && (
                    <View style={styles.footerItem}>
                        <Ionicons name="checkmark-circle-outline" size={12} color={Colors.success} />
                        <Text style={[styles.footerText, { color: Colors.success }]}>
                            Validé {formatTime(ticket.validatedAt)}
                        </Text>
                    </View>
                )}
            </View>
        </View>
    );
});

PressingCard.displayName = 'PressingCard';
export default PressingCard;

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
        backgroundColor: 'rgba(167,139,250,0.15)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerInfo: {
        flex: 1,
        gap: 2,
    },
    pressingName: {
        ...Typography.bodySemiBold,
        color: Colors.textPrimary,
    },
    driverName: {
        ...Typography.caption,
        color: Colors.textSecondary,
    },
    codeRow: {
        backgroundColor: Colors.surfaceElevated,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        marginBottom: Spacing.md,
        alignItems: 'center',
        gap: Spacing.sm,
    },
    codeLabel: {
        ...Typography.micro,
        color: Colors.textTertiary,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    codeDisplay: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    digitBox: {
        width: 32,
        height: 36,
        backgroundColor: Colors.border,
        borderRadius: BorderRadius.sm,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(167,139,250,0.3)',
    },
    digit: {
        ...Typography.h4,
        color: '#A78BFA',
    },
    itemsRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: Spacing.xs,
        marginBottom: Spacing.md,
    },
    itemsText: {
        ...Typography.caption,
        color: Colors.textSecondary,
        flex: 1,
        lineHeight: 18,
    },
    footer: {
        flexDirection: 'row',
        gap: Spacing.lg,
    },
    footerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    footerText: {
        ...Typography.micro,
        color: Colors.textTertiary,
    },
});
