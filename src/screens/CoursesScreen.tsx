import React, { useState, useCallback } from 'react';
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
import { useCourses } from '../hooks/useCourses';
import { useLiveUpdate } from '../hooks/useLiveUpdate';
import CourseCard from '../components/CourseCard';
import SkeletonLoader from '../components/SkeletonLoader';
import { Course, CourseStatus, DeliveryType } from '../types';
import { Colors, Spacing, BorderRadius, Typography } from '../theme';

type TabKey = 'all' | CourseStatus;

const TABS: Array<{ key: TabKey; label: string; color: string }> = [
    { key: 'all', label: 'Tout', color: Colors.textPrimary },
    { key: CourseStatus.DISPONIBLE, label: 'Dispo', color: Colors.success },
    { key: CourseStatus.EN_ATTENTE, label: 'Attente', color: Colors.warning },
    { key: CourseStatus.EN_COURS, label: 'En cours', color: Colors.info },
    { key: CourseStatus.TERMINEE, label: 'Terminée', color: '#A78BFA' },
];

const ITEM_HEIGHT = 190;

const CoursesScreen = () => {
    const { courses, coursesByStatus, isLoading, setFilters, refresh, filters } = useCourses();
    const [activeTab, setActiveTab] = useState<TabKey>('all');
    const [activeType, setActiveType] = useState<DeliveryType | 'all'>('all');

    useLiveUpdate(refresh, 6000);

    const handleTabChange = useCallback(
        (tab: TabKey) => {
            setActiveTab(tab);
            setFilters({ ...filters, status: tab === 'all' ? undefined : (tab as CourseStatus) });
        },
        [filters, setFilters]
    );

    const handleTypeFilter = useCallback(
        (type: DeliveryType | 'all') => {
            setActiveType(type);
            setFilters({ ...filters, type: type === 'all' ? undefined : type });
        },
        [filters, setFilters]
    );

    const filteredData: Course[] = activeTab === 'all' ? courses : (coursesByStatus as any)[activeTab] ?? [];

    const renderItem = useCallback(
        ({ item }: ListRenderItemInfo<Course>) => <CourseCard course={item} onPress={() => { }} />,
        []
    );

    const keyExtractor = useCallback((item: Course) => item.id, []);
    const getItemLayout = useCallback(
        (_: any, index: number) => ({ length: ITEM_HEIGHT, offset: ITEM_HEIGHT * index, index }),
        []
    );

    const typeOptions: Array<{ label: string; value: DeliveryType | 'all' }> = [
        { label: 'Tous', value: 'all' },
        { label: 'Colis', value: DeliveryType.COLIS },
        { label: 'Nourriture', value: DeliveryType.NOURRITURE },
        { label: 'Documents', value: DeliveryType.DOCUMENTS },
        { label: 'Pressing', value: DeliveryType.PRESSING },
    ];

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Courses</Text>
                <Text style={styles.count}>{filteredData.length} résultats</Text>
            </View>

            {/* Status Tabs */}
            <View style={styles.tabsWrapper}>
                <View style={styles.tabs}>
                    {TABS.map((tab) => {
                        const count =
                            tab.key === 'all' ? courses.length : (coursesByStatus as any)[tab.key]?.length ?? 0;
                        return (
                            <TouchableOpacity
                                key={tab.key}
                                style={[styles.tab, activeTab === tab.key && { borderBottomColor: tab.color, borderBottomWidth: 2 }]}
                                onPress={() => handleTabChange(tab.key)}
                                activeOpacity={0.8}
                            >
                                <Text style={[styles.tabLabel, activeTab === tab.key && { color: tab.color }]}>
                                    {tab.label}
                                </Text>
                                <View style={[styles.tabBadge, { backgroundColor: `${tab.color}22` }]}>
                                    <Text style={[styles.tabBadgeText, { color: tab.color }]}>{count}</Text>
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>

            {/* Type Pills */}
            <View style={styles.typeRow}>
                {typeOptions.map((opt) => (
                    <TouchableOpacity
                        key={opt.value}
                        style={[styles.typePill, activeType === opt.value && styles.typePillActive]}
                        onPress={() => handleTypeFilter(opt.value)}
                        activeOpacity={0.8}
                    >
                        <Text style={[styles.typePillText, activeType === opt.value && styles.typePillTextActive]}>
                            {opt.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* List */}
            {isLoading && courses.length === 0 ? (
                <SkeletonLoader count={4} />
            ) : (
                <FlatList
                    data={filteredData}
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
    list: { paddingTop: Spacing.xs, paddingBottom: Spacing.xxxl },
    empty: { alignItems: 'center', padding: Spacing.xxxl },
    emptyText: { ...Typography.body, color: Colors.textTertiary },
});
