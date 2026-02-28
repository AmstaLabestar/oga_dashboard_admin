import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  ListRenderItemInfo,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { useDrivers } from '../hooks/useDrivers';
import { useLiveUpdate } from '../hooks/useLiveUpdate';
import DriverCard from '../components/DriverCard';
import ConfirmModal from '../components/ConfirmModal';
import SkeletonLoader from '../components/SkeletonLoader';
import { Driver, DriverStatus } from '../types';
import { BorderRadius, Colors, Spacing, Typography } from '../theme';

const ITEM_HEIGHT = 200;

const DriversManagementScreen = () => {
  const { drivers, isLoading, isToggling, error, handleToggle, setFilters, refresh, clearError } = useDrivers();
  const stats = useMemo(
    () => ({
      total: drivers.length,
      active: drivers.filter((driver) => driver.status === DriverStatus.ACTIF).length,
      inactive: drivers.filter((driver) => driver.status === DriverStatus.DESACTIVE).length,
      withActiveCourse: drivers.filter((driver) => driver.activeCourseId !== null).length,
    }),
    [drivers]
  );
  const isFocused = useIsFocused();

  const [pendingToggleId, setPendingToggleId] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const [activeFilter, setActiveFilter] = useState<DriverStatus | 'all'>('all');

  useLiveUpdate(refresh, 8000, isFocused);

  useEffect(() => {
    const id = setTimeout(() => {
      setFilters({
        search: searchText.trim() ? searchText.trim() : undefined,
        status: activeFilter === 'all' ? undefined : activeFilter,
      });
    }, 300);

    return () => clearTimeout(id);
  }, [activeFilter, searchText, setFilters]);

  const handleTogglePress = useCallback((id: string) => {
    setPendingToggleId(id);
  }, []);

  const handleConfirm = useCallback(async () => {
    if (!pendingToggleId) return;
    await handleToggle(pendingToggleId);
    setPendingToggleId(null);
  }, [handleToggle, pendingToggleId]);

  const pendingDriver = drivers.find((driver) => driver.id === pendingToggleId);
  const isDeactivating = pendingDriver?.status === DriverStatus.ACTIF;

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<Driver>) => (
      <DriverCard driver={item} onToggle={handleTogglePress} onPress={() => {}} />
    ),
    [handleTogglePress]
  );

  const filterOptions: Array<{ label: string; value: DriverStatus | 'all' }> = useMemo(
    () => [
      { label: 'Tous', value: 'all' },
      { label: 'Actifs', value: DriverStatus.ACTIF },
      { label: 'Desactives', value: DriverStatus.DESACTIVE },
    ],
    []
  );

  return (
    <SafeAreaView style={styles.container}>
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
            <Text style={[styles.statLabel, { color: Colors.danger }]}>Desactives</Text>
          </View>
          <View style={[styles.statChip, { backgroundColor: Colors.infoSurface }]}>
            <Text style={[styles.statValue, { color: Colors.info }]}>{stats.withActiveCourse}</Text>
            <Text style={[styles.statLabel, { color: Colors.info }]}>En course</Text>
          </View>
        </View>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color={Colors.textTertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un livreur..."
            placeholderTextColor={Colors.textTertiary}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
      </View>

      <View style={styles.filterRow}>
        {filterOptions.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[styles.filterPill, activeFilter === option.value && styles.filterPillActive]}
            onPress={() => setActiveFilter(option.value)}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.filterPillText,
                activeFilter === option.value && styles.filterPillTextActive,
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {error ? (
        <TouchableOpacity style={styles.errorBox} onPress={clearError} activeOpacity={0.8}>
          <Ionicons name="warning-outline" size={16} color={Colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </TouchableOpacity>
      ) : null}

      {isLoading && drivers.length === 0 ? (
        <SkeletonLoader count={4} />
      ) : (
        <FlatList
          data={drivers}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          getItemLayout={(_, index) => ({ length: ITEM_HEIGHT, offset: ITEM_HEIGHT * index, index })}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refresh} tintColor={Colors.primary} />}
          windowSize={5}
          maxToRenderPerBatch={8}
          removeClippedSubviews
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="person-outline" size={40} color={Colors.textTertiary} />
              <Text style={styles.emptyText}>Aucun livreur trouve</Text>
            </View>
          }
        />
      )}

      <ConfirmModal
        visible={!!pendingToggleId}
        title={isDeactivating ? 'Desactiver ce livreur ?' : 'Activer ce livreur ?'}
        message={
          isDeactivating
            ? `${pendingDriver?.name} ne pourra plus accepter de nouvelles courses.`
            : `${pendingDriver?.name} pourra a nouveau accepter des courses.`
        }
        confirmLabel={isToggling ? 'Traitement...' : isDeactivating ? 'Desactiver' : 'Activer'}
        destructive={isDeactivating}
        icon={isDeactivating ? 'pause-circle-outline' : 'play-circle-outline'}
        onConfirm={handleConfirm}
        onCancel={() => setPendingToggleId(null)}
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
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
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
  errorBox: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.danger,
    backgroundColor: Colors.dangerSurface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  errorText: { ...Typography.caption, color: Colors.danger, flex: 1 },
  list: { paddingTop: Spacing.xs, paddingBottom: Spacing.xxxl },
  empty: { alignItems: 'center', padding: Spacing.xxxl, gap: Spacing.md },
  emptyText: { ...Typography.body, color: Colors.textTertiary },
});
