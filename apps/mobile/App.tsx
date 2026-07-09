import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import { AuthProvider, AuthContext } from './src/contexts/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import GoalsListScreen from './src/screens/GoalsListScreen';
import GoalDetailScreen from './src/screens/GoalDetailScreen';
import GoalFormScreen from './src/screens/GoalFormScreen';
import HabitsListScreen from './src/screens/HabitsListScreen';
import HabitDetailScreen from './src/screens/HabitDetailScreen';
import HabitFormScreen from './src/screens/HabitFormScreen';
import { useContext, useState } from 'react';
import type { AuthContextType } from './src/types/auth';

const Stack = createNativeStackNavigator();

function AuthStack() {
  const [showLogin, setShowLogin] = useState(true);

  if (showLogin) {
    return <LoginScreen onSwitch={() => setShowLogin(false)} />;
  }
  return <RegisterScreen onSwitch={() => setShowLogin(true)} />;
}

function AppNavigator() {
  const auth = useContext(AuthContext) as AuthContextType;

  if (auth.isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {auth.isAuthenticated ? (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="GoalsList" component={GoalsListScreen} />
            <Stack.Screen name="GoalDetail" component={GoalDetailScreen} />
            <Stack.Screen name="GoalForm" component={GoalFormScreen} />
            <Stack.Screen name="HabitsList" component={HabitsListScreen} />
            <Stack.Screen name="HabitDetail" component={HabitDetailScreen} />
            <Stack.Screen name="HabitForm" component={HabitFormScreen} />
          </>
        ) : (
          <Stack.Screen name="Auth" component={AuthStack} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}
