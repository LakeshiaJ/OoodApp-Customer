import React, { useState, useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import PaymentScreen from './PaymentScreen';
// Reach directly into your subfolder to pull the clean, interactive screens
import { auth, db } from './firebaseConfig';
import AuthScreen from './Oooddriverapp-Customer/AuthScreen';
import ProfileManagement from './Oooddriverapp-Customer/ProfileManagement';
import RideRequestDashboard from './Oooddriverapp-Customer/RideRequestDashboard';
import SupportScreen from './SupportScreen';
import SettingsScreen from './SettingsScreen';
// Some screens may not have proper TS props declared; coerce to any for navigation props.
const Settings = SettingsScreen as any;
export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [profileCompleted, setProfileCompleted] = useState<boolean>(false);
const [currentScreen, setCurrentScreen] = useState('Dashboard');
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        try {
          const userDoc = await getDoc(doc(db, "customers", currentUser.uid));
          if (userDoc.exists() && userDoc.data()?.profileCompleted === true) {
            setProfileCompleted(true);
          } else {
            setProfileCompleted(false);
          }
        } catch (error) {
          console.error("Error reading backend user index: ", error);
          setProfileCompleted(false);
        }
      } else {
        setUser(null);
        setProfileCompleted(false);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  if (!profileCompleted) {
    return <ProfileManagement onComplete={() => setProfileCompleted(true)} />;
  }

  if (currentScreen === 'Profile') {
    return <ProfileManagement onComplete={() => setCurrentScreen('Dashboard')} />;
  }
if (currentScreen === 'Payments') {
    return <PaymentScreen onBack={() => setCurrentScreen('Dashboard')} />; 
  }
if (currentScreen === 'Support') {
    return <SupportScreen onBack={() => setCurrentScreen('Dashboard')} />
  }

  if (currentScreen === 'Settings') {
    return <SettingsScreen setCurrentScreen={setCurrentScreen} />;
  }

  return (
    <RideRequestDashboard
      navigation={{ navigate: () => {}, goBack: () => {} } as any}
      navigateToProfile={() => setCurrentScreen('Profile')}
      navigateToPayments={() => setCurrentScreen('Payments')}
      navigateToSupport={() => setCurrentScreen('Support')}
      navigateToSettings={() => setCurrentScreen('Settings')}
    />
  
  );
}

