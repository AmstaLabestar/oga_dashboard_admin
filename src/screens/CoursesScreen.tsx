import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  ListRenderItemInfo,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { useCourses } from '../hooks/useCourses';
import { useLiveUpdate } from '../hooks/useLiveUpdate';
import CourseCard from '../components/CourseCard';
import SkeletonLoader from '../components/SkeletonLoader';
import { BorderRadius, Colors, Spacing, Typography } from '../theme';
import { Course, CourseStatus, DeliveryType } from '../types';

type TabKey = 'all' | CourseStatus;

const TABS: Array<{ key: TabKey; label: string; color: string }> = [
  { key: 'all', label: 'Tout', color: Colors.textPrimary },
  { key: CourseStatus.DISPONIBLE, label: 'Dispo', color: Colors.success },
  { key: CourseStatus.EN_ATTENTE, label: 'Attente', color: Colors.warning },
  { key: CourseStatus.EN_COURS, label: 'En cours', color: Colors.info },
  { key: CourseStatus.TERMINEE, label: 'Terminee', color: '#A78BFA' },
];

const ITEM_HEIGHT = 190;

const CoursesScreen = () => {
  const { courses, coursesByStatus, isLoading, error, setFilters, clearError, refresh } = useCourses();
  const isFocused = useIsFocused();

  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [activeType, setActiveType] = useState<DeliveryType | 'all'>('all');

  useLiveUpdate(refresh, 6000, isFocused);

  useEffect(() => {
    setFilters({
      status: activeTab === 'all' ? undefined : activeTab,
      type: activeType === 'all' ? undefined : activeType,
    });
  }, [activeTab, activeType, setFilters]);

  const filteredData: Course[] = activeTab === 'all' ? courses : (coursesByStatus as Record<string, Course[]>)[activeTab] ?? [];

  const typeOptions: Array<{ label: string; value: DeliveryType | 'all' }> = [
    { label: 'Tous', value: 'all' },
    { label: 'Colis', value: DeliveryType.COLIS },
    { label: 'Nourriture', value: DeliveryType.NOURRITURE },
    { label: 'Documents', value: DeliveryType.DOCUMENTS },
    { label: 'Pressing', value: DeliveryType.PRESSING },
  ];

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<Course>) => <CourseCard course={item} onPress={() => {}} />,
    []
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Courses</Text>
        <Text style={styles.count}>{filteredData.length} resultats</Text>
      </View>

      <View style={styles.tabsWrapper}>
        <View style={styles.tabs}>
          {TABS.map((tab) => {
            const count = tab.key === 'all' ? courses.length : (coursesByStatus as Record<string, Course[]>)[tab.key]?.length ?? 0;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tab, activeTab === tab.key && { borderBottomColor: tab.color, borderBottomWidth: 2 }]}
                onPress={() => setActiveTab(tab.key)}
                activeOpacity={0.8}
              >
                <Text style={[styles.tabLabel, activeTab === tab.key && { color: tab.color }]}>{tab.label}</Text>
                <View style={[styles.tabBadge, { backgroundColor: `${tab.color}22` }]}>
                  <Text style={[styles.tabBadgeText, { color: tab.color }]}>{count}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.typeRow}>
        {typeOptions.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[styles.typePill, activeType === option.value && styles.typePillActive]}
            onPress={() => setActiveType(option.value)}
            activeOpacity={0.8}
          >
            <Text style={[styles.typePillText, activeType === option.value && styles.typePillTextActive]}>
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

      {isLoading && courses.length === 0 ? (
        <SkeletonLoader count={4} />
      ) : (
        <FlatList
          data={filteredData}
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
              <Text style={styles.emptyText}>Aucune course pour ce filtre</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

export default CoursesScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  title: { ...Typography.h2, color: Colors.textPrimary },
  count: { ...Typography.caption, color: Colors.textTertiary },
  tabsWrapper: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: Spacing.md,
  },
  tabs: { flexDirection: 'row', paddingHorizontal: Spacing.lg },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: Spacing.sm,
    gap: 4,
  },
  tabLabel: { ...Typography.micro, color: Colors.textTertiary, fontWeight: '600' },
  tabBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: BorderRadius.full,
  },
  tabBadgeText: { ...Typography.micro },
  typeRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
    flexWrap: 'wrap',
  },
  typePill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  typePillActive: { backgroundColor: Colors.primarySurface, borderColor: Colors.primary },
  typePillText: { ...Typography.micro, color: Colors.textSecondary },
  typePillTextActive: { color: Colors.primary },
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
  empty: { alignItems: 'center', padding: Spacing.xxxl },
  emptyText: { ...Typography.body, color: Colors.textTertiary },
});
