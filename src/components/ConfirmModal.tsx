import React, { memo, useCallback } from 'react';
import {
    Modal,
    View,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../theme';

interface ConfirmModalProps {
    visible: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    destructive?: boolean;
    icon?: keyof typeof Ionicons.glyphMap;
    onConfirm: () => void;
    onCancel: () => void;
}

const ConfirmModal = memo<ConfirmModalProps>(
    ({
        visible,
        title,
        message,
        confirmLabel = 'Confirmer',
        cancelLabel = 'Annuler',
        destructive = false,
        icon = 'alert-circle-outline',
        onConfirm,
        onCancel,
    }) => {
        const handleConfirm = useCallback(() => onConfirm(), [onConfirm]);
        const handleCancel = useCallback(() => onCancel(), [onCancel]);

        const accentColor = destructive ? Colors.danger : Colors.primary;

        return (
            <Modal transparent visible={visible} animationType="fade" onRequestClose={onCancel}>
                <TouchableWithoutFeedback onPress={onCancel}>
                    <View style={styles.overlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.modal}>
                                <View style={[styles.iconWrapper, { backgroundColor: `${accentColor}20` }]}>
                                    <Ionicons name={icon} size={32} color={accentColor} />
                                </View>
                                <Text style={styles.title}>{title}</Text>
                                <Text style={styles.message}>{message}</Text>
                                <View style={styles.buttons}>
                                    <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel} activeOpacity={0.8}>
                                        <Text style={styles.cancelText}>{cancelLabel}</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.confirmBtn, { backgroundColor: accentColor }]}
                                        onPress={handleConfirm}
                                        activeOpacity={0.8}
                                    >
                                        <Text style={styles.confirmText}>{confirmLabel}</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        );
    }
);

ConfirmModal.displayName = 'ConfirmModal';
export default ConfirmModal;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: Spacing.xl,
    },
    modal: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.xl,
        padding: Spacing.xxl,
        width: '100%',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
        ...Shadows.md,
    },
    iconWrapper: {
        width: 64,
        height: 64,
        borderRadius: BorderRadius.full,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    title: {
        ...Typography.h3,
        color: Colors.textPrimary,
        marginBottom: Spacing.sm,
        textAlign: 'center',
    },
    message: {
        ...Typography.body,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: Spacing.xxl,
    },
    buttons: {
        flexDirection: 'row',
        gap: Spacing.md,
        width: '100%',
    },
    cancelBtn: {
        flex: 1,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.md,
        backgroundColor: Colors.surfaceElevated,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    cancelText: {
        ...Typography.bodyMedium,
        color: Colors.textSecondary,
    },
    confirmBtn: {
        flex: 1,
        paddingVertical: Spacing.md,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
    },
    confirmText: {
        ...Typography.bodyMedium,
        color: Colors.textInverse,
        fontWeight: '700',
    },
});
