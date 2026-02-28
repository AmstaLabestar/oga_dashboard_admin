import React, { useCallback, useEffect } from 'react';
import { FlatList, ListRenderItemInfo, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { usePressingStore } from '../store/pressingStore';
import { useLiveUpdate } from '../hooks/useLiveUpdate';
import PressingCard from '../components/PressingCard';
import SkeletonLoader from '../components/SkeletonLoader';
import KPICard from '../components/KPICard';
import { PressingTicket } from '../types';
import { BorderRadius, Colors, Spacing, Typography } from '../theme';

const PressingScreen = () => {
  const { tickets, kpis, isLoading, error, fetchTickets, fetchKPIs, clearError } = usePressingStore();
  const isFocused = useIsFocused();

  useEffect(() => {
    fetchTickets();
    fetchKPIs();
  }, [fetchKPIs, fetchTickets]);

  const handleRefresh = useCallback(() => {
    fetchTickets();
    fetchKPIs();
  }, [fetchTickets, fetchKPIs]);

  useLiveUpdate(handleRefresh, 6000, isFocused);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<PressingTicket>) => <PressingCard ticket={item} />,
    []
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={tickets}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <Text style={styles.title}>Pressing</Text>
              <Text style={styles.subtitle}>Gestion des tickets et validation codes</Text>
            </View>

            {error ? (
              <TouchableOpacity style={styles.errorBox} onPress={clearError} activeOpacity={0.8}>
                <Ionicons name="warning-outline" size={16} color={Colors.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </TouchableOpacity>
            ) : null}

            <Text style={styles.sectionTitle}>Statistiques du jour</Text>
            <View style={styles.kpiGrid}>
              <KPICard
                title="Taux validation"
                value={kpis ? `${kpis.validationRate}%` : '-'}
                icon="shield-checkmark-outline"
                gradient={['#064E3B', '#065F46']}
                iconColor="#34D399"
                valueColor="#34D399"
                style={styles.kpiCard}
              />
              <KPICard
                title="Tickets vendus"
                value={kpis?.ticketsSoldToday ?? '-'}
                icon="ticket-outline"
                gradient={['#1E1B4B', '#3730A3']}
                iconColor="#818CF8"
                valueColor="#818CF8"
                style={styles.kpiCard}
              />
              <KPICard
                title="En cours"
                value={kpis?.ticketsEnCours ?? '-'}
                icon="hourglass-outline"
                gradient={['#2D1B69', '#4C1D95']}
                iconColor="#A78BFA"
                valueColor="#A78BFA"
                style={styles.kpiCard}
              />
              <KPICard
                title="Codes invalides"
                value={kpis?.invalidCodes ?? '-'}
                icon="close-circle-outline"
                gradient={['#450A0A', '#7F1D1D']}
                iconColor="#FCA5A5"
                valueColor="#FCA5A5"
                style={styles.kpiCard}
              />
              <KPICard
                title="Delai validation"
                value={kpis ? `${kpis.avgValidationTime} min` : '-'}
                icon="timer-outline"
                gradient={['#1E3A5F', '#1D4ED8']}
                iconColor="#93C5FD"
                valueColor="#93C5FD"
                style={styles.kpiCard}
              />
            </View>

            <Text style={styles.sectionTitle}>Tickets pressing ({tickets.length})</Text>
          </>
        }
        ListEmptyComponent={
          isLoading ? (
            <SkeletonLoader count={3} />
          ) : (
            <View style={styles.empty}>
              <Ionicons name="shirt-outline" size={40} color={Colors.textTertiary} />
              <Text style={styles.emptyText}>Aucun ticket pressing</Text>
            </View>
          )
        }
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={handleRefresh} tintColor={Colors.primary} />}
        contentContainerStyle={styles.list}
        windowSize={5}
        maxToRenderPerBatch={6}
        removeClippedSubviews
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default PressingScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  title: { ...Typography.h2, color: Colors.textPrimary },
  subtitle: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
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
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.lg,
    justifyContent: 'space-between',
    rowGap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  kpiCard: {
    width: '48.5%',
  },
  list: { paddingBottom: Spacing.xxxl },
  empty: { alignItems: 'center', padding: Spacing.xxxl, gap: Spacing.md },
  emptyText: { ...Typography.body, color: Colors.textTertiary },
});
