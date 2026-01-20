import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, StyleSheet } from 'react-native';

// Importam ecranele
import HomeScreen from './screens/HomeScreen';
import WalletScreen from './screens/WalletScreen';
import StatsScreen from './screens/StatsScreen'; // <--- Vom crea acest fisier imediat
import SettingsScreen from './screens/SettingsScreen'; // <--- Vom crea si asta simplu

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: true,
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginBottom: 5 },
          tabBarStyle: {
            position: 'absolute',
            bottom: 20,
            left: 20,
            right: 20,
            elevation: 5,
            backgroundColor: '#ffffff',
            borderRadius: 20,
            height: 70,
            paddingBottom: 0,
            borderTopWidth: 0,
            ...styles.shadow
          },
          tabBarActiveTintColor: '#059669',
          tabBarInactiveTintColor: '#9ca3af',
        }}
      >
        <Tab.Screen name="Home" component={HomeScreen} options={{
            tabBarIcon: ({ focused, color }) => <Ionicons name={focused ? 'home' : 'home-outline'} size={24} color={color} />
        }}/>
        
        <Tab.Screen name="Stats" component={StatsScreen} options={{
            tabBarIcon: ({ focused, color }) => <Ionicons name={focused ? 'pie-chart' : 'pie-chart-outline'} size={24} color={color} />
        }}/>

        <Tab.Screen name="Wallet" component={WalletScreen} options={{
            tabBarIcon: ({ focused, color }) => <Ionicons name={focused ? 'wallet' : 'wallet-outline'} size={24} color={color} />
        }}/>

        <Tab.Screen name="Settings" component={SettingsScreen} options={{
            tabBarIcon: ({ focused, color }) => <Ionicons name={focused ? 'settings' : 'settings-outline'} size={24} color={color} />
        }}/>
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  shadow: {
    shadowColor: '#7F5DF0',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 3.5,
    elevation: 5
  }
});