import React, { useCallback, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    RefreshControl,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { useCourses } from '../hooks/useCourses';
import { useLiveUpdate } from '../hooks/useLiveUpdate';
import KPICard from '../components/KPICard';
import { Colors, Spacing, BorderRadius, Typography } from '../theme';

const DashboardHomeScreen = () => {
    const { kpis, isKPILoading, refreshKPIs } = useCourses();
    const isFocused = useIsFocused();

    // Live update every 5 seconds
    const handleLiveRefresh = useCallback(() => {
        refreshKPIs();
    }, [refreshKPIs]);

    useLiveUpdate(handleLiveRefresh, 5000, isFocused);

    const formatCFA = (n: number) =>
        n >= 1000 ? `${(n / 1000).toFixed(0)}k F` : `${n} F`;

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scroll}
                refreshControl={
                    <RefreshControl
                        refreshing={isKPILoading}
                        onRefresh={refreshKPIs}
                        tintColor={Colors.primary}
                    />
                }
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>Tableau de bord</Text>
                        <Text style={styles.date}>
                            {new Date().toLocaleDateString('fr-FR', {
                                weekday: 'long',
                                day: 'numeric',
                                month: 'long',
                            })}
                        </Text>
                    </View>
                    <View style={styles.liveIndicator}>
                        <View style={styles.liveDot} />
                        <Text style={styles.liveText}>LIVE</Text>
                    </View>
                </View>

                {/* Section: Courses Status */}
                <Text style={styles.sectionTitle}>Volume des courses</Text>
                {isKPILoading && !kpis ? (
                    <ActivityIndicator color={Colors.primary} style={{ marginVertical: 20 }} />
                ) : (
                    <View style={styles.grid}>
                        <KPICard
                            title="Disponibles"
                            value={kpis?.totalCoursesDisponible ?? 0}
                            icon="radio-button-on-outline"
                            gradient={Colors.kpiGradients.disponible}
                            iconColor={Colors.success}
                            valueColor={Colors.success}
                        />
                        <KPICard
                            title="En attente"
                            value={kpis?.totalCoursesEnAttente ?? 0}
                            icon="time-outline"
                            gradient={Colors.kpiGradients.en_attente}
                            iconColor={Colors.warning}
                            valueColor={Colors.warning}
                        />
                        <KPICard
                            title="En cours"
                            value={kpis?.totalCoursesEnCours ?? 0}
                            icon="bicycle-outline"
                            gradient={Colors.kpiGradients.en_cours}
                            iconColor="#60A5FA"
                            valueColor="#60A5FA"
                        />
                        <KPICard
                            title="Terminées"
                            value={kpis?.totalCoursesTerminees ?? 0}
                            subtitle="Aujourd'hui"
                            icon="checkmark-circle-outline"
                            gradient={Colors.kpiGradients.terminee}
                            iconColor="#34D399"
                            valueColor="#34D399"
                            trend="up"
                            trendValue="+12%"
                        />
                    </View>
                )}

                {/* Section: Financial */}
                <Text style={styles.sectionTitle}>Finances du jour</Text>
                <View style={styles.grid}>
                    <KPICard
                        title="Revenus"
                        value={kpis ? formatCFA(kpis.revenueToday) : '—'}
                        subtitle="Courses terminées"
                        icon="cash-outline"
                        gradient={Colors.kpiGradients.revenue}
                        iconColor="#FCD34D"
                        valueColor="#FCD34D"
                        trend="up"
                        trendValue="+8%"
                    />
                    <KPICard
                        title="Commission"
                        value={kpis ? formatCFA(kpis.commissionToday) : '—'}
                        subtitle="10% du CA"
                        icon="pie-chart-outline"
                        gradient={Colors.kpiGradients.commission}
                        iconColor="#F9A8D4"
                        valueColor="#F9A8D4"
                    />
                </View>

                {/* Section: Performance */}
                <Text style={styles.sectionTitle}>Performance</Text>
                <View style={styles.grid}>
                    <KPICard
                        title="Taux acceptation"
                        value={kpis ? `${kpis.acceptanceRate}%` : '—'}
                        icon="stats-chart-outline"
                        gradient={Colors.kpiGradients.acceptance}
                        iconColor="#2DD4BF"
                        valueColor="#2DD4BF"
                    />
                    <KPICard
                        title="Délai démarrage"
                        value={kpis ? `${kpis.avgStartTime} min` : '—'}
                        subtitle="Acceptation → Départ"
                        icon="speedometer-outline"
                        gradient={Colors.kpiGradients.avgTime}
                        iconColor="#818CF8"
                        valueColor="#818CF8"
                    />
                </View>

                <View style={{ height: Spacing.xxxl }} />
            </ScrollView>
        </SafeAreaView>
    );
};

export default DashboardHomeScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scroll: {
        paddingTop: Spacing.lg,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.xl,
    },
    greeting: {
        ...Typography.h2,
        color: Colors.textPrimary,
    },
    date: {
        ...Typography.body,
        color: Colors.textSecondary,
        marginTop: 2,
        textTransform: 'capitalize',
    },
    liveIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: 'rgba(34,197,94,0.15)',
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
        borderRadius: BorderRadius.full,
        borderWidth: 1,
        borderColor: 'rgba(34,197,94,0.3)',
    },
    liveDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: Colors.success,
    },
    liveText: {
        ...Typography.micro,
        color: Colors.success,
        letterSpacing: 1,
    },
    sectionTitle: {
        ...Typography.h4,
        color: Colors.textPrimary,
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
        marginTop: Spacing.lg,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: Spacing.lg,
        gap: Spacing.md,
    },
});
