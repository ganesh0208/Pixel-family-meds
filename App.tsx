import React, { useEffect, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { isSupabaseConfigured } from './src/services/supabase';
import {
  getNotificationsEnabled,
  syncMedicineNotifications,
} from './src/services/notifications';
import { useAuth, useFamily } from './src/hooks';
import { colors } from './src/theme';
import {
  LoadingScreen,
  SetupScreen,
  AuthScreen,
  OnboardingScreen,
  DashboardScreen,
  QuestsScreen,
  AddEditMedicineScreen,
  RewardsScreen,
  SettingsScreen,
} from './src/screens';
import type {
  ChecklistStackParams,
  DoseLog,
  Family,
  MainTabParams,
  Medicine,
  MemberWithProfile,
} from './src/types';

const Tab = createBottomTabNavigator<MainTabParams>();
const ChecklistStack = createNativeStackNavigator<ChecklistStackParams>();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.primary,
    background: colors.bg,
    card: colors.bgLight,
    text: colors.text,
    border: colors.border,
    notification: colors.gold,
  },
};

interface MainTabsProps {
  userId: string;
  userEmail?: string;
  family: Family;
  members: MemberWithProfile[];
  medicines: Medicine[];
  logs: DoseLog[];
  questFilterUserId: string | null;
  setQuestFilterUserId: (id: string | null) => void;
  toggleDose: (medicineId: string) => Promise<void>;
  addMedicine: (name: string, time: string) => Promise<boolean>;
  updateMedicine: (id: string, name: string, time: string) => Promise<boolean>;
  archiveMedicine: (id: string) => Promise<boolean>;
  updateMemberProfile: (displayName: string, avatar: string) => Promise<boolean>;
  refresh: () => void;
  signOut: () => void;
}

function MainTabs({
  userId,
  userEmail,
  family,
  members,
  medicines,
  logs,
  questFilterUserId,
  setQuestFilterUserId,
  toggleDose,
  addMedicine,
  updateMedicine,
  archiveMedicine,
  updateMemberProfile,
  refresh,
  signOut,
}: MainTabsProps) {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(10, insets.bottom);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.bgLight,
          borderTopWidth: 3,
          borderTopColor: colors.border,
          height: 58 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 6,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tab.Screen
        name="DashboardTab"
        options={{
          title: 'Party',
          tabBarIcon: ({ focused }) => (
            <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>⚔️</Text>
          ),
        }}
      >
        {({ navigation }) => (
          <DashboardScreen
            userId={userId}
            family={family}
            members={members}
            medicines={medicines}
            logs={logs}
            onToggleDose={toggleDose}
            onRefresh={refresh}
            onOpenRewards={() => navigation.navigate('RewardsTab')}
            onOpenQuestsForMember={memberId => {
              setQuestFilterUserId(memberId);
              navigation.navigate('QuestsTab');
            }}
            onOpenAddMedicine={() => {
              (navigation as any).navigate('QuestsTab', { screen: 'AddMedicine' });
            }}
            onOpenEditMedicine={(med: Medicine) => {
              (navigation as any).navigate('QuestsTab', {
                screen: 'EditMedicine',
                params: { medicineId: med.id },
              });
            }}
          />
        )}
      </Tab.Screen>

      <Tab.Screen
        name="QuestsTab"
        options={{
          title: 'Quests',
          tabBarIcon: ({ focused }) => (
            <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>📋</Text>
          ),
        }}
      >
        {() => (
          <ChecklistStack.Navigator
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.bg },
            }}
          >
            <ChecklistStack.Screen name="Checklist">
              {({ navigation }) => (
                <QuestsScreen
                  userId={userId}
                  members={members}
                  medicines={medicines}
                  logs={logs}
                  initialFilterUserId={questFilterUserId}
                  onToggleDose={toggleDose}
                  onRefresh={refresh}
                  onOpenAddMedicine={() => navigation.navigate('AddMedicine')}
                  onOpenEditMedicine={med =>
                    navigation.navigate('EditMedicine', { medicineId: med.id })
                  }
                />
              )}
            </ChecklistStack.Screen>

            <ChecklistStack.Screen
              name="AddMedicine"
              options={{ presentation: 'modal' }}
            >
              {({ navigation }) => (
                <AddEditMedicineScreen
                  onSave={addMedicine}
                  onCancel={() => navigation.goBack()}
                />
              )}
            </ChecklistStack.Screen>

            <ChecklistStack.Screen
              name="EditMedicine"
              options={{ presentation: 'modal' }}
            >
              {({ route, navigation }) => {
                const target = medicines.find(m => m.id === route.params.medicineId);
                return (
                  <AddEditMedicineScreen
                    medicine={target}
                    onSave={(name, time) =>
                      target
                        ? updateMedicine(target.id, name, time)
                        : Promise.resolve(false)
                    }
                    onArchive={archiveMedicine}
                    onCancel={() => navigation.goBack()}
                  />
                );
              }}
            </ChecklistStack.Screen>
          </ChecklistStack.Navigator>
        )}
      </Tab.Screen>

      <Tab.Screen
        name="RewardsTab"
        options={{
          title: 'Rewards',
          tabBarIcon: ({ focused }) => (
            <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>🏆</Text>
          ),
        }}
      >
        {() => (
          <RewardsScreen
            userId={userId}
            members={members}
            medicines={medicines}
            logs={logs}
          />
        )}
      </Tab.Screen>

      <Tab.Screen
        name="SettingsTab"
        options={{
          title: 'Hero',
          tabBarIcon: ({ focused }) => (
            <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>⚙️</Text>
          ),
        }}
      >
        {() => (
          <SettingsScreen
            userId={userId}
            userEmail={userEmail}
            family={family}
            members={members}
            medicines={medicines}
            onUpdateProfile={updateMemberProfile}
            onSignOut={signOut}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  const {
    session,
    loading: authLoading,
    pendingConfirmationEmail,
    signIn,
    signUp,
    resendConfirmation,
    signOut,
  } = useAuth();
  const {
    family,
    members,
    medicines,
    logs,
    loading: familyLoading,
    createFamily,
    joinFamily,
    addMedicine,
    updateMedicine,
    archiveMedicine,
    updateMemberProfile,
    toggleDose,
    refresh,
  } = useFamily(session);

  const [questFilterUserId, setQuestFilterUserId] = useState<string | null>(null);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId || !family) return;
    getNotificationsEnabled(userId).then(enabled => {
      if (enabled) {
        syncMedicineNotifications(medicines, userId, true);
      }
    });
  }, [session?.user?.id, family?.id, medicines]);

  if (!isSupabaseConfigured) {
    return (
      <SafeAreaProvider>
        <SetupScreen />
      </SafeAreaProvider>
    );
  }

  if (authLoading) {
    return (
      <SafeAreaProvider>
        <LoadingScreen />
      </SafeAreaProvider>
    );
  }

  if (!session) {
    return (
      <SafeAreaProvider>
        <AuthScreen
          pendingConfirmationEmail={pendingConfirmationEmail}
          onSignIn={signIn}
          onSignUp={signUp}
          onResendConfirmation={resendConfirmation}
        />
      </SafeAreaProvider>
    );
  }

  if (familyLoading && !family) {
    return (
      <SafeAreaProvider>
        <LoadingScreen />
      </SafeAreaProvider>
    );
  }

  if (!family) {
    return (
      <SafeAreaProvider>
        <OnboardingScreen
          onCreateFamily={createFamily}
          onJoinFamily={joinFamily}
          onSignOut={signOut}
        />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navTheme}>
        <MainTabs
          userId={session.user.id}
          userEmail={session.user.email}
          family={family}
          members={members}
          medicines={medicines}
          logs={logs}
          questFilterUserId={questFilterUserId}
          setQuestFilterUserId={setQuestFilterUserId}
          toggleDose={toggleDose}
          addMedicine={addMedicine}
          updateMedicine={updateMedicine}
          archiveMedicine={archiveMedicine}
          updateMemberProfile={updateMemberProfile}
          refresh={refresh}
          signOut={signOut}
        />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabLabel: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  tabIcon: {
    fontSize: 18,
    opacity: 0.65,
  },
  tabIconFocused: {
    opacity: 1,
  },
});
