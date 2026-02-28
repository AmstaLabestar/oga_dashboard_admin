import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { mockCourses, mockDrivers } from '../data/mockData';
import { CourseStatus, DeliveryType } from '../types';
import { Colors, Spacing, BorderRadius, Typography } from '../theme';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - Spacing.lg * 2;
const BAR_MAX_HEIGHT = 80;

const AnalyticsScreen = () => {
    // Compute all analytics in one useMemo to avoid multiple re-computations
    const analytics = useMemo(() => {
        const todayBase = new Date().toISOString().split('T')[0];
        const todayCourses = mockCourses.filter((c) => c.createdAt.startsWith(todayBase));

        // Revenue per type
        const revenueByType = Object.values(DeliveryType).map((type) => {
            const total = todayCourses
                .filter((c) => c.type === type && c.status === CourseStatus.TERMINEE)
                .reduce((sum, c) => sum + c.price, 0);
            return { type, total };
        });

        const maxRevenue = Math.max(...revenueByType.map((r) => r.total), 1);

        // Courses by hour (0-23) using createdAt
        const byHour: number[] = Array(8).fill(0);
        todayCourses.forEach((c) => {
            const hour = new Date(c.createdAt).getHours();
            const slot = Math.floor(hour / 3); // 3-hour slots: 0-2, 3-5, ..., 21-23
            byHour[slot] = (byHour[slot] || 0) + 1;
        });
        const maxByHour = Math.max(...byHour, 1);

        // Driver stats
        const topDrivers = [...mockDrivers]
            .sort((a, b) => b.totalCourses - a.totalCourses)
            .slice(0, 5);

        // Total metrics
        const totalRevenue = todayCourses
            .filter((c) => c.status === CourseStatus.TERMINEE)
            .reduce((sum, c) => sum + c.price, 0);

        const acceptanceRate =
            todayCourses.length === 0
                ? 0
                : Math.round(
                    (todayCourses.filter((c) => c.status === CourseStatus.TERMINEE).length /
                        todayCourses.length) * 100
                );

        return { revenueByType, maxRevenue, byHour, maxByHour, topDrivers, totalRevenue, acceptanceRate };
    }, []);

    const TYPE_COLORS: Record<DeliveryType, string> = {
        [DeliveryType.COLIS]: Colors.primary,
        [DeliveryType.NOURRITURE]: Colors.warning,
        [DeliveryType.DOCUMENTS]: Colors.info,
        [DeliveryType.PRESSING]: '#A78BFA',
    };

    const HOUR_LABELS = ['00h', '03h', '06h', '09h', '12h', '15h', '18h', '21h'];

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>Analytiques</Text>
                    <Text style={styles.subtitle}>Aperçu du {new Date().toLocaleDateString('fr-FR')}</Text>
                </View>

                {/* Summary Cards */}
                <View style={styles.summaryRow}>
                    <View style={styles.summaryCard}>
                        <Text style={[styles.summaryVal, { color: Colors.success }]}>
                            {analytics.totalRevenue.toLocaleString()} F
                        </Text>
                        <Text style={styles.summaryLabel}>Revenus totaux</Text>
                    </View>
                    <View style={styles.summaryCard}>
                        <Text style={[styles.summaryVal, { color: Colors.primary }]}>
                            {Math.round(analytics.totalRevenue * 0.1).toLocaleString()} F
                        </Text>
                        <Text style={styles.summaryLabel}>Commission (10%)</Text>
                    </View>
                    <View style={styles.summaryCard}>
                        <Text style={[styles.summaryVal, { color: Colors.info }]}>
                            {analytics.acceptanceRate}%
                        </Text>
                        <Text style={styles.summaryLabel}>Acceptation</Text>
                    </View>
                </View>

                {/* Revenue by Type Bar Chart */}
                <Text style={styles.sectionTitle}>Revenus par type de livraison</Text>
                <View style={styles.chartCard}>
                    <View style={styles.barChart}>
                        {analytics.revenueByType.map(({ type, total }) => {
                            const barHeight = Math.max((total / analytics.maxRevenue) * BAR_MAX_HEIGHT, 4);
                            return (
                                <View key={type} style={styles.barGroup}>
                                    <Text style={styles.barValue}>
                                        {total > 0 ? `${(total / 1000).toFixed(1)}k` : '0'}
                                    </Text>
                                    <View
                                        style={[
                                            styles.bar,
                                            { height: barHeight, backgroundColor: TYPE_COLORS[type as DeliveryType] },
                                        ]}
                                    />
                                    <Text style={styles.barLabel}>{type.charAt(0).toUpperCase() + type.slice(0, 3)}</Text>
                                </View>
                            );
                        })}
                    </View>
                </View>

                {/* Volume par tranche horaire */}
                <Text style={styles.sectionTitle}>Volume par tranche horaire</Text>
                <View style={styles.chartCard}>
                    <View style={styles.barChart}>
                        {analytics.byHour.map((count, idx) => {
                            const barHeight = Math.max((count / analytics.maxByHour) * BAR_MAX_HEIGHT, 4);
                            return (
                                <View key={idx} style={styles.barGroup}>
                                    <Text style={styles.barValue}>{count}</Text>
                                    <View
                                        style={[
                                            styles.bar,
                                            { height: barHeight, backgroundColor: '#3B82F6', opacity: 0.7 + (idx / analytics.byHour.length) * 0.3 },
                                        ]}
                                    />
                                    <Text style={styles.barLabel}>{HOUR_LABELS[idx]}</Text>
                                </View>
                            );
                        })}
                    </View>
                </View>

                {/* Top Drivers */}
                <Text style={styles.sectionTitle}>Top 5 livreurs</Text>
                <View style={styles.chartCard}>
                    {analytics.topDrivers.map((driver, i) => {
                        const barWidth =
                            CHART_WIDTH * 0.7 * (driver.totalCourses / analytics.topDrivers[0].totalCourses);
                        return (
                            <View key={driver.id} style={styles.driverRow}>
                                <Text style={styles.rank}>#{i + 1}</Text>
                                <View style={styles.driverMeta}>
                                    <View style={styles.driverNameRow}>
                                        <Text style={styles.driverName}>{driver.name}</Text>
                                        <Text style={styles.driverCount}>{driver.totalCourses} courses</Text>
                                    </View>
                                    <View style={styles.driverBarBg}>
                                        <View
                                            style={[
                                                styles.driverBar,
                                                {
                                                    width: barWidth,
                                                    backgroundColor: i === 0 ? Colors.primary : Colors.info,
                                                },
                                            ]}
                                        />
                                    </View>
                                </View>
                                <Text style={styles.ratingText}>⭐ {driver.rating}</Text>
                            </View>
                        );
                    })}
                </View>

                {/* Commission Breakdown */}
                <Text style={styles.sectionTitle}>Répartition des commissions</Text>
                <View style={styles.chartCard}>
                    {analytics.revenueByType
                        .filter((r) => r.total > 0)
                        .map(({ type, total }) => {
                            const commission = Math.round(total * 0.1);
                            const pct =
                                analytics.totalRevenue === 0
                                    ? 0
                                    : Math.round((total / analytics.totalRevenue) * 100);
                            return (
                                <View key={type} style={styles.commRow}>
                                    <View style={[styles.commDot, { backgroundColor: TYPE_COLORS[type as DeliveryType] }]} />
                                    <Text style={styles.commType}>{type}</Text>
                                    <View style={styles.commBarBg}>
                                        <View
                                            style={[
                                                styles.commBar,
                                                {
                                                    width: `${pct}%`,
                                                    backgroundColor: TYPE_COLORS[type as DeliveryType],
                                                },
                                            ]}
                                        />
                                    </View>
                                    <Text style={styles.commVal}>{commission.toLocaleString()} F</Text>
                                </View>
                            );
                        })}
                </View>

                <View style={{ height: Spacing.xxxl }} />
            </ScrollView>
        </SafeAreaView>
    );
};

export default AnalyticsScreen;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scroll: { paddingTop: Spacing.lg, paddingBottom: Spacing.xxxl },
    header: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
    title: { ...Typography.h2, color: Colors.textPrimary },
    subtitle: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
    summaryRow: { flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: Spacing.md, marginBottom: Spacing.lg },
    summaryCard: {
        flex: 1,
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    summaryVal: { ...Typography.h4, fontWeight: '700' },
    summaryLabel: { ...Typography.micro, color: Colors.textTertiary, marginTop: 2, textAlign: 'center' },
    sectionTitle: {
        ...Typography.h4,
        color: Colors.textPrimary,
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
    },
    chartCard: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        marginHorizontal: Spacing.lg,
        marginBottom: Spacing.lg,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    barChart: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-around',
        height: BAR_MAX_HEIGHT + 40,
    },
    barGroup: { alignItems: 'center', flex: 1, gap: 4 },
    barValue: { ...Typography.micro, color: Colors.textTertiary },
    bar: { width: 28, borderRadius: 4 },
    barLabel: { ...Typography.micro, color: Colors.textTertiary },
    driverRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        marginBottom: Spacing.md,
    },
    rank: { ...Typography.captionMedium, color: Colors.textTertiary, width: 24 },
    driverMeta: { flex: 1, gap: 4 },
    driverNameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    driverName: { ...Typography.captionMedium, color: Colors.textPrimary },
    driverCount: { ...Typography.micro, color: Colors.textTertiary },
    driverBarBg: {
        height: 8,
        backgroundColor: Colors.surfaceElevated,
        borderRadius: 4,
        overflow: 'hidden',
    },
    driverBar: { height: '100%', borderRadius: 4 },
    ratingText: { ...Typography.micro, color: Colors.warning },
    commRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        marginBottom: Spacing.md,
    },
    commDot: { width: 8, height: 8, borderRadius: 4 },
    commType: { ...Typography.caption, color: Colors.textSecondary, width: 70, textTransform: 'capitalize' },
    commBarBg: {
        flex: 1,
        height: 8,
        backgroundColor: Colors.surfaceElevated,
        borderRadius: 4,
        overflow: 'hidden',
    },
    commBar: { height: '100%', borderRadius: 4 },
    commVal: { ...Typography.captionMedium, color: Colors.textPrimary, width: 70, textAlign: 'right' },
});
