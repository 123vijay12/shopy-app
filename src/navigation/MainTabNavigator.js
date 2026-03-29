import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts } from '../constants';

import DashboardScreen from '../screens/dashboard/DashboardScreen';
import UsersScreen from '../screens/users/UsersScreen';
import UserFormScreen from '../screens/users/UserFormScreen';
import ItemsScreen from '../screens/items/ItemsScreen';
import ItemFormScreen from '../screens/items/ItemFormScreen';
import SalesScreen from '../screens/sales/SalesScreen';
import ReportsScreen from '../screens/reports/ReportsScreen';

const Tab = createBottomTabNavigator();
const UsersStack = createNativeStackNavigator();
const ItemsStack = createNativeStackNavigator();

const UsersNavigator = () => (
  <UsersStack.Navigator screenOptions={{ headerShown: false }}>
    <UsersStack.Screen name="UsersList" component={UsersScreen} />
    <UsersStack.Screen name="UserForm" component={UserFormScreen} />
  </UsersStack.Navigator>
);

const ItemsNavigator = () => (
  <ItemsStack.Navigator screenOptions={{ headerShown: false }}>
    <ItemsStack.Screen name="ItemsList" component={ItemsScreen} />
    <ItemsStack.Screen name="ItemForm" component={ItemFormScreen} />
  </ItemsStack.Navigator>
);

const TAB_ICONS = {
  Dashboard: { active: 'home', inactive: 'home-outline' },
  Users: { active: 'people', inactive: 'people-outline' },
  Items: { active: 'cube', inactive: 'cube-outline' },
  Sales: { active: 'cart', inactive: 'cart-outline' },
  Reports: { active: 'bar-chart', inactive: 'bar-chart-outline' },
};

const MainTabNavigator = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: Colors.primary,
      tabBarInactiveTintColor: Colors.textLight,
      tabBarStyle: {
        backgroundColor: Colors.surface,
        borderTopColor: Colors.borderLight,
        borderTopWidth: 1,
        height: 62,
        paddingBottom: 8,
        paddingTop: 6,
      },
      tabBarLabelStyle: {
        fontSize: 11,
        fontWeight: '600',
      },
      tabBarIcon: ({ focused, color, size }) => {
        const icons = TAB_ICONS[route.name];
        const iconName = focused ? icons.active : icons.inactive;
        return <Ionicons name={iconName} size={size} color={color} />;
      },
    })}
  >
    <Tab.Screen name="Dashboard" component={DashboardScreen} />
    <Tab.Screen name="Users" component={UsersNavigator} />
    <Tab.Screen name="Items" component={ItemsNavigator} />
    <Tab.Screen name="Sales" component={SalesScreen} />
    <Tab.Screen name="Reports" component={ReportsScreen} />
  </Tab.Navigator>
);

export default MainTabNavigator;
