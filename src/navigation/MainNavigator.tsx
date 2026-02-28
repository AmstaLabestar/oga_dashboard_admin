import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Typography } from '../theme';

import DashboardHomeScreen from '../screens/DashboardHomeScreen';
import DriversManagementScreen from '../screens/DriversManagementScreen';
import CoursesScreen from '../screens/CoursesScreen';
import PressingScreen from '../screens/PressingScreen';
import TicketsScreen from '../screens/TicketsScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';

export type TabParamList = {
    Dashboard: undefined;
    Drivers: undefined;
    Courses: undefined;
    Pressing: undefined;
    Tickets: undefined;
    Analytics: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

const TAB_CONFIG = [
    {
        name: 'Dashboard' as const,
        label: 'Accueil',
        icon: 'grid-outline' as const,
        iconFocused: 'grid' as const,
        component: DashboardHomeScreen,
    },
    {
        name: 'Drivers' as const,
        label: 'Livreurs',
        icon: 'people-outline' as const,
        iconFocused: 'people' as const,
        component: DriversManagementScreen,
    },
    {
        name: 'Courses' as const,
        label: 'Courses',
        icon: 'bicycle-outline' as const,
        iconFocused: 'bicycle' as const,
        component: CoursesScreen,
    },
    {
        name: 'Pressing' as const,
        label: 'Pressing',
        icon: 'shirt-outline' as const,
        iconFocused: 'shirt' as const,
        component: PressingScreen,
    },
    {
        name: 'Tickets' as const,
        label: 'Tickets',
        icon: 'receipt-outline' as const,
        iconFocused: 'receipt' as const,
        component: TicketsScreen,
    },
    {
        name: 'Analytics' as const,
        label: 'Analytics',
        icon: 'bar-chart-outline' as const,
        iconFocused: 'bar-chart' as const,
        component: AnalyticsScreen,
    },
];

const MainNavigator = () => {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => {
                const config = TAB_CONFIG.find((t) => t.name === route.name)!;
                return {
                    headerShown: false,
                    tabBarShowLabel: true,
                    tabBarActiveTintColor: Colors.primary,
                    tabBarInactiveTintColor: Colors.textTertiary,
                    tabBarStyle: {
                        backgroundColor: Colors.surface,
                        borderTopColor: Colors.border,
                        borderTopWidth: 1,
                        paddingBottom: Platform.OS === 'ios' ? 8 : 4,
                        paddingTop: 6,
                        height: Platform.OS === 'ios' ? 80 : 62,
                    },
                    tabBarLabelStyle: {
                        ...Typography.micro,
                    },
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? config.iconFocused : config.icon}
                            size={22}
                            color={color}
                        />
                    ),
                };
            }}
        >
            {TAB_CONFIG.map(({ name, label, component }) => (
                <Tab.Screen
                    key={name}
                    name={name}
                    component={component}
                    options={{ tabBarLabel: label }}
                />
            ))}
        </Tab.Navigator>
    );
};

export default MainNavigator;
