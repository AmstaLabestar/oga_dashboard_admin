import React, { memo, useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';
import { Colors, BorderRadius, Spacing } from '../theme';

interface SkeletonLoaderProps {
    count?: number;
    style?: ViewStyle;
}

const SkeletonItem = memo(() => {
    const shimmer = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(shimmer, { toValue: 1, duration: 1000, useNativeDriver: true }),
                Animated.timing(shimmer, { toValue: 0, duration: 1000, useNativeDriver: true }),
            ])
        );
        animation.start();
        return () => animation.stop();
    }, [shimmer]);

    const opacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.7] });

    return (
        <Animated.View style={[styles.card, { opacity }]}>
            <View style={styles.headerRow}>
                <View style={styles.circle} />
                <View style={styles.headerLines}>
                    <View style={[styles.line, { width: '60%' }]} />
                    <View style={[styles.line, { width: '40%', marginTop: 6 }]} />
                </View>
                <View style={[styles.badge]} />
            </View>
            <View style={styles.body}>
                <View style={[styles.line, { width: '90%', height: 10 }]} />
                <View style={[styles.line, { width: '70%', height: 10, marginTop: 8 }]} />
            </View>
            <View style={styles.footer}>
                {[0, 1, 2].map((i) => (
                    <View key={i} style={[styles.line, { width: 60, height: 10 }]} />
                ))}
            </View>
        </Animated.View>
    );
});

const SkeletonLoader = memo<SkeletonLoaderProps>(({ count = 3 }) => (
    <>
        {Array.from({ length: count }).map((_, i) => (
            <SkeletonItem key={i} />
        ))}
    </>
));

SkeletonLoader.displayName = 'SkeletonLoader';
export default SkeletonLoader;

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        marginHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
        borderWidth: 1,
        borderColor: Colors.border,
        gap: Spacing.md,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    circle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.border,
    },
    headerLines: {
        flex: 1,
        gap: 4,
    },
    badge: {
        width: 60,
        height: 20,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.border,
    },
    body: {
        backgroundColor: Colors.surfaceElevated,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        gap: 4,
    },
    line: {
        height: 12,
        borderRadius: BorderRadius.sm,
        backgroundColor: Colors.border,
    },
    footer: {
        flexDirection: 'row',
        gap: Spacing.md,
    },
});
