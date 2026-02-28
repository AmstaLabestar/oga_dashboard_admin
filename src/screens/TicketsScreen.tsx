import React, { useEffect, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    StyleSheet,
    ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTicketsStore } from '../store/ticketsStore';
import { useLiveUpdate } from '../hooks/useLiveUpdate';
import SkeletonLoader from '../components/SkeletonLoader';
import StatusBadge from '../components/StatusBadge';
import { Ticket, TicketStatus } from '../types';
import { Colors, Spacing, BorderRadius, Typography } from '../theme';

const ITEM_HEIGHT = 140;

const TicketItem = React.memo<{ ticket: Ticket }>(({ ticket }) => {
    const formatDate = (iso?: string) => {
        if (!iso) return '—';
        const d = new Date(iso);
        return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
    };

    return (
        <View style={ticketStyles.card}>
            <View style={ticketStyles.header}>
                <View>
                    <Text style={ticketStyles.id}>#{ticket.id.toUpperCase()}</Text>
                    <Text style={ticketStyles.type}>{ticket.type}</Text>
                </View>
                <StatusBadge status={ticket.status} size="sm" />
            </View>
            <Text style={ticketStyles.description} numberOfLines={2}>{ticket.description}</Text>
            <View style={ticketStyles.footer}>
                <View style={ticketStyles.footerItem}>
                    <Ionicons name="person-outline" size={12} color={Colors.textTertiary} />
                    <Text style={ticketStyles.footerText}>{ticket.driverName}</Text>
                </View>
                <View style={ticketStyles.footerItem}>
                    <Ionicons name="cash-outline" size={12} color={Colors.success} />
                    <Text style={[ticketStyles.footerText, { color: Colors.success }]}>
                        {ticket.amount.toLocaleString()} F
                    </Text>
                </View>
                <View style={ticketStyles.footerItem}>
                    <Ionicons name="time-outline" size={12} color={Colors.textTertiary} />
                    <Text style={ticketStyles.footerText}>{formatDate(ticket.createdAt)}</Text>
                </View>
            </View>
        </View>
    );
});

const TABS: Array<{ key: TicketStatus; label: string; color: string }> = [
    { key: 'pending', label: 'En attente', color: Colors.warning },
    { key: 'validated', label: 'Validés', color: Colors.success },
    { key: 'invalid', label: 'Invalides', color: Colors.danger },
];

const TicketsScreen = () => {
    const { tickets, kpis, isLoading, activeTab, fetchTickets, fetchKPIs, setActiveTab } =
        useTicketsStore();

    useEffect(() => {
        fetchTickets();
        fetchKPIs();
    }, []);

    const handleRefresh = useCallback(() => {
        fetchTickets();
        fetchKPIs();
    }, [fetchTickets, fetchKPIs]);

    useLiveUpdate(handleRefresh, 8000);

    const filteredTickets = useMemo(
        () => tickets.filter((t) => t.status === activeTab),
        [tickets, activeTab]
    );

    const tabCounts = useMemo(
        () => ({
            pending: tickets.filter((t) => t.status === 'pending').length,
            validated: tickets.filter((t) => t.status === 'validated').length,
            invalid: tickets.filter((t) => t.status === 'invalid').length,
        }),
        [tickets]
    );

    const renderItem = useCallback(
        ({ item }: ListRenderItemInfo<Ticket>) => <TicketItem ticket={item} />,
        []
    );

    const keyExtractor = useCallback((item: Ticket) => item.id, []);
    const getItemLayout = useCallback(
        (_: any, index: number) => ({ length: ITEM_HEIGHT, offset: ITEM_HEIGHT * index, index }),
        []
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Header + KPIs */}
            <View style={styles.header}>
                <Text style={styles.title}>Tickets</Text>
            </View>

            {/* KPI Summary Bar */}
            {kpis && (
                <View style={styles.kpiBar}>
                    <View style={styles.kpiItem}>
                        <Text style={[styles.kpiVal, { color: Colors.warning }]}>{kpis.pendingCount}</Text>
                        <Text style={styles.kpiLabel}>En attente</Text>
                    </View>
                    <View style={styles.kpiItem}>
                        <Text style={[styles.kpiVal, { color: Colors.success }]}>{kpis.validatedToday}</Text>
                        <Text style={styles.kpiLabel}>Validés</Text>
                    </View>
                    <View style={styles.kpiItem}>
                        <Text style={[styles.kpiVal, { color: Colors.danger }]}>{kpis.invalidCount}</Text>
                        <Text style={styles.kpiLabel}>Invalides</Text>
                    </View>
                    <View style={[styles.kpiItem, { borderRightWidth: 0 }]}>
                        <Text style={[styles.kpiVal, { color: Colors.success, fontSize: 14 }]}>
                            {kpis.totalRevenueToday.toLocaleString()} F
                        </Text>
                        <Text style={styles.kpiLabel}>Revenus</Text>
                    </View>
                </View>
            )}

            {/* Tabs */}
            <View style={styles.tabs}>
                {TABS.map((tab) => (
                    <TouchableOpacity
                        key={tab.key}
                        style={[styles.tab, activeTab === tab.key && { borderBottomColor: tab.color, borderBottomWidth: 2 }]}
                        onPress={() => setActiveTab(tab.key)}
                        activeOpacity={0.8}
                    >
                        <Text style={[styles.tabLabel, activeTab === tab.key && { color: tab.color }]}>
                            {tab.label}
                        </Text>
                        <View style={[styles.tabCount, { backgroundColor: `${tab.color}22` }]}>
                            <Text style={[styles.tabCountText, { color: tab.color }]}>
                                {tabCounts[tab.key]}
                            </Text>
                        </View>
                    </TouchableOpacity>
                ))}
            </View>

            {/* List */}
            {isLoading && tickets.length === 0 ? (
                <SkeletonLoader count={3} />
            ) : (
                <FlatList
                    data={filteredTickets}
                    renderItem={renderItem}
                    keyExtractor={keyExtractor}
                    getItemLayout={getItemLayout}
                    contentContainerStyle={styles.list}
                    refreshControl={
                        <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} tintColor={Colors.primary} />
                    }
                    windowSize={5}
                    maxToRenderPerBatch={8}
                    removeClippedSubviews
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <Ionicons name="receipt-outline" size={40} color={Colors.textTertiary} />
                            <Text style={styles.emptyText}>Aucun ticket</Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
};

export default TicketsScreen;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.lg,
        marginBottom: Spacing.md,
    },
    title: { ...Typography.h2, color: Colors.textPrimary },
    kpiBar: {
        flexDirection: 'row',
        backgroundColor: Colors.surface,
        marginHorizontal: Spacing.lg,
        borderRadius: BorderRadius.lg,
        borderWidth: 1,
        borderColor: Colors.border,
        marginBottom: Spacing.md,
        overflow: 'hidden',
    },
    kpiItem: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: Spacing.md,
        borderRightWidth: 1,
        borderRightColor: Colors.border,
    },
    kpiVal: { ...Typography.h4, fontWeight: '700' },
    kpiLabel: { ...Typography.micro, color: Colors.textTertiary, marginTop: 2 },
    tabs: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: Spacing.sm,
        gap: 5,
    },
    tabLabel: { ...Typography.captionMedium, color: Colors.textTertiary },
    tabCount: {
        paddingHorizontal: 5,
        paddingVertical: 2,
        borderRadius: BorderRadius.full,
    },
    tabCountText: { ...Typography.micro },
    list: { paddingBottom: Spacing.xxxl },
    empty: { alignItems: 'center', padding: Spacing.xxxl, gap: Spacing.md },
    emptyText: { ...Typography.body, color: Colors.textTertiary },
});

const ticketStyles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        marginHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
        borderWidth: 1,
        borderColor: Colors.border,
        gap: Spacing.sm,
        minHeight: ITEM_HEIGHT,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    id: { ...Typography.micro, color: Colors.textTertiary },
    type: { ...Typography.bodySemiBold, color: Colors.textPrimary, textTransform: 'capitalize' },
    description: { ...Typography.caption, color: Colors.textSecondary, lineHeight: 18 },
    footer: { flexDirection: 'row', gap: Spacing.md, flexWrap: 'wrap' },
    footerItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    footerText: { ...Typography.micro, color: Colors.textTertiary },
});
