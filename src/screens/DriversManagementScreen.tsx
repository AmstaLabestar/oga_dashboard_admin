import React, { useState, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    FlatList,
    TextInput,
    TouchableOpacity,
    RefreshControl,
    StyleSheet,
    ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDrivers } from '../hooks/useDrivers';
import { useLiveUpdate } from '../hooks/useLiveUpdate';
import { selectDriverStats } from '../store/driversStore';
import { useDriversStore } from '../store/driversStore';
import DriverCard from '../components/DriverCard';
import ConfirmModal from '../components/ConfirmModal';
import SkeletonLoader from '../components/SkeletonLoader';
import { Driver, DriverStatus } from '../types';
import { Colors, Spacing, BorderRadius, Typography } from '../theme';

const ITEM_HEIGHT = 200;

const DriversManagementScreen = () => {
    const { drivers, isLoading, handleToggle, setFilters, refresh, filters } = useDrivers();
    const stats = useDriversStore(selectDriverStats);

    const [pendingToggleId, setPendingToggleId] = useState<string | null>(null);
    const [searchText, setSearchText] = useState('');
    const [activeFilter, setActiveFilter] = useState<DriverStatus | 'all'>('all');

    // Live update every 8 seconds
    useLiveUpdate(refresh, 8000);

    const handleTogglePress = useCallback((id: string) => {
        setPendingToggleId(id);
    }, []);

    const handleConfirm = useCallback(async () => {
        if (pendingToggleId) {
            await handleToggle(pendingToggleId);
            setPendingToggleId(null);
        }
    }, [pendingToggleId, handleToggle]);

    const handleCancel = useCallback(() => setPendingToggleId(null), []);

    const handleSearch = useCallback(
        (text: string) => {
            setSearchText(text);
            setFilters({ ...filters, search: text });
        },
        [filters, setFilters]
    );

    const handleStatusFilter = useCallback(
        (status: DriverStatus | 'all') => {
            setActiveFilter(status);
            setFilters({ ...filters, status: status === 'all' ? undefined : status });
        },
        [filters, setFilters]
    );

    const pendingDriver = drivers.find((d) => d.id === pendingToggleId);
    const isDeactivating = pendingDriver?.status === DriverStatus.ACTIF;

    const renderItem = useCallback(
        ({ item }: ListRenderItemInfo<Driver>) => (
            <DriverCard driver={item} onToggle={handleTogglePress} onPress={() => { }} />
        ),
        [handleTogglePress]
    );

    const keyExtractor = useCallback((item: Driver) => item.id, []);
    const getItemLayout = useCallback(
        (_: any, index: number) => ({ length: ITEM_HEIGHT, offset: ITEM_HEIGHT * index, index }),
        []
    );

    const filterOptions: Array<{ label: string; value: DriverStatus | 'all' }> = [
        { label: 'Tous', value: 'all' },
        { label: 'Actifs', value: DriverStatus.ACTIF },
        { label: 'Désactivés', value: DriverStatus.DESACTIVE },
    ];

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Livreurs</Text>
                <View style={styles.statsRow}>
                    <View style={styles.statChip}>
                        <Text style={styles.statValue}>{stats.total}</Text>
                        <Text style={styles.statLabel}>Total</Text>
                    </View>
                    <View style={[styles.statChip, { backgroundColor: Colors.successSurface }]}>
                        <Text style={[styles.statValue, { color: Colors.success }]}>{stats.active}</Text>
                        <Text style={[styles.statLabel, { color: Colors.success }]}>Actifs</Text>
                    </View>
                    <View style={[styles.statChip, { backgroundColor: Colors.dangerSurface }]}>
                        <Text style={[styles.statValue, { color: Colors.danger }]}>{stats.inactive}</Text>
                        <Text style={[styles.statLabel, { color: Colors.danger }]}>Désactivés</Text>
                    </View>
                    <View style={[styles.statChip, { backgroundColor: Colors.infoSurface }]}>
                        <Text style={[styles.statValue, { color: Colors.info }]}>{stats.withActiveCourse}</Text>
                        <Text style={[styles.statLabel, { color: Colors.info }]}>En course</Text>
                    </View>
                </View>
            </View>

            {/* Search */}
            <View style={styles.searchRow}>
                <View style={styles.searchBox}>
                    <Ionicons name="search-outline" size={16} color={Colors.textTertiary} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Rechercher un livreur..."
                        placeholderTextColor={Colors.textTertiary}
                        value={searchText}
                        onChangeText={handleSearch}
                    />
                </View>
            </View>

            {/* Filter Pills */}
            <View style={styles.filterRow}>
                {filterOptions.map((opt) => (
                    <TouchableOpacity
                        key={opt.value}
                        style={[styles.filterPill, activeFilter === opt.value && styles.filterPillActive]}
                        onPress={() => handleStatusFilter(opt.value)}
                        activeOpacity={0.8}
                    >
                        <Text
                            style={[
                                styles.filterPillText,
                                activeFilter === opt.value && styles.filterPillTextActive,
                            ]}
                        >
                            {opt.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* List */}
            {isLoading && drivers.length === 0 ? (
                <SkeletonLoader count={4} />
            ) : (
                <FlatList
                    data={drivers}
                    renderItem={renderItem}
                    keyExtractor={keyExtractor}
                    getItemLayout={getItemLayout}
                    contentContainerStyle={styles.list}
                    refreshControl={
                        <RefreshControl refreshing={isLoading} onRefresh={refresh} tintColor={Colors.primary} />
                    }
                    windowSize={5}
                    maxToRenderPerBatch={8}
                    removeClippedSubviews
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <Ionicons name="person-outline" size={40} color={Colors.textTertiary} />
                            <Text style={styles.emptyText}>Aucun livreur trouvé</Text>
                        </View>
                    }
                />
            )}

            {/* Confirm Modal */}
            <ConfirmModal
                visible={!!pendingToggleId}
                title={isDeactivating ? 'Désactiver ce livreur ?' : 'Activer ce livreur ?'}
                message={
                    isDeactivating
                        ? `${pendingDriver?.name} ne pourra plus accepter de nouvelles courses.`
                        : `${pendingDriver?.name} pourra à nouveau accepter des courses.`
                }
                confirmLabel={isDeactivating ? 'Désactiver' : 'Activer'}
                destructive={isDeactivating}
                icon={isDeactivating ? 'pause-circle-outline' : 'play-circle-outline'}
                onConfirm={handleConfirm}
                onCancel={handleCancel}
            />
        </SafeAreaView>
    );
};

export default DriversManagementScreen;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.lg,
        marginBottom: Spacing.md,
        gap: Spacing.md,
    },
    title: { ...Typography.h2, color: Colors.textPrimary },
    statsRow: { flexDirection: 'row', gap: Spacing.sm },
    statChip: {
        flex: 1,
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.md,
        paddingVertical: Spacing.sm,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    statValue: { ...Typography.bodyMedium, color: Colors.textPrimary, fontWeight: '700' },
    statLabel: { ...Typography.micro, color: Colors.textTertiary },
    searchRow: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.md,
        paddingHorizontal: Spacing.md,
        gap: Spacing.sm,
        borderWidth: 1,
        borderColor: Colors.border,
        height: 44,
    },
    searchInput: { ...Typography.body, color: Colors.textPrimary, flex: 1 },
    filterRow: { flexDirection: 'row', paddingHorizontal: Spacing.lg, gap: Spacing.sm, marginBottom: Spacing.md },
    filterPill: {
        paddingHorizontal: Spacing.md,
        paddingVertical: 6,
        borderRadius: BorderRadius.full,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    filterPillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
    filterPillText: { ...Typography.captionMedium, color: Colors.textSecondary },
    filterPillTextActive: { color: Colors.textInverse },
    list: { paddingTop: Spacing.xs, paddingBottom: Spacing.xxxl },
    empty: { alignItems: 'center', padding: Spacing.xxxl, gap: Spacing.md },
    emptyText: { ...Typography.body, color: Colors.textTertiary },
});
