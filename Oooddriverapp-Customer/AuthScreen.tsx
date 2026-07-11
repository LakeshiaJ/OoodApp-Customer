import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View, Alert, ActivityIndicator } from 'react-native';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

// Attempt to resolve firebaseConfig from a few likely relative paths so IDE/TS
// resolution errors are avoided if the file is in a different folder.
// If none found, auth will be null and auth calls will fail gracefully.
let auth: any = null;
try {
  // @ts-ignore
  auth = require('./firebaseConfig').auth;
} catch (_) {
  try {
    // @ts-ignore
    auth = require('../firebaseConfig').auth;
  } catch (_) {
    try {
      // @ts-ignore
      auth = require('../../firebaseConfig').auth;
    } catch (_) {
      auth = null;
    }
  }
}

export default function AuthScreen() {
 // Change these lines:
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
const [isSignUp, setIsSignUp] = useState(false);
const [loading, setLoading] = useState(false);


  const handleAuthExecution = async () => {
    // 1. Validation Check: Stop execution if fields are empty
    if (!email.trim() || !password.trim()) {
      Alert.alert("Input Required", "Please provide a valid email address and password profile.");
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        // Create a brand new authentication account profile
        await createUserWithEmailAndPassword(auth, email.trim(), password);
        Alert.alert("Account Created", "Welcome to oooddriversapp! Let's set up your profile next.");
      } else {
        // Authenticate existing user records
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (error: any) {
      console.error("Firebase Auth Error: ", error.code);
      // Give clear, friendly errors to your users based on Firebase error keys
      let friendlyMessage = error.message;
      if (error.code === 'auth/invalid-credential') friendlyMessage = "Incorrect email address or password.";
      if (error.code === 'auth/email-already-in-use') friendlyMessage = "This email is already registered.";
      if (error.code === 'auth/invalid-email') friendlyMessage = "Please enter a valid email address structure.";
      
      Alert.alert("Sign In Issue", friendlyMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.appTitle}>oooddriversapp</Text>
      <Text style={styles.subHeaderLabel}>{isSignUp ? "Create an account to start moving" : "Sign in to continue"}</Text>

      {/* Interactive Input Form Control Modules */}
      <TextInput 
        style={styles.formInputField} 
        placeholder="Email Address" 
        value={email} 
        onChangeText={setEmail} 
        autoCapitalize="none" 
        keyboardType="email-address"
        editable={!loading}
      />
      
      <TextInput 
        style={styles.formInputField} 
        placeholder="Password" 
        value={password} 
        onChangeText={setPassword} 
        secureTextEntry 
        autoCapitalize="none"
        editable={!loading}
      />

      {/* Primary Execution Authentication Trigger CTA Button */}
      <TouchableOpacity 
        style={[styles.primaryActionButton, loading && styles.disabledButtonState]} 
        onPress={handleAuthExecution}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.actionButtonTextLabel}>{isSignUp ? "SIGN UP" : "SIGN IN"}</Text>
        )}
      </TouchableOpacity>

      {/* Switch Gateway View Context Toggle Link */}
      <TouchableOpacity onPress={() => !loading && setIsSignUp(!isSignUp)} style={styles.toggleLinkWrapper}>
        <Text style={styles.contextToggleLinkText}>
          {isSignUp ? "Already have an account? Sign In" : "New customer? Create an account"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 26, backgroundColor: '#fff' },
  appTitle: { fontSize: 34, fontWeight: '900', textAlign: 'center', color: '#CD1818', letterSpacing: -1 },
  subHeaderLabel: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 35, marginTop: 4, fontWeight: '500' },
  formInputField: { borderWidth: 1, borderColor: '#EBEBEB', padding: 16, borderRadius: 14, marginBottom: 16, fontSize: 16, backgroundColor: '#FAFAFA', color: '#333' },
  primaryActionButton: { backgroundColor: '#CD1818', padding: 18, borderRadius: 14, alignItems: 'center', marginTop: 10, shadowColor: '#CD1818', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 3 },
  disabledButtonState: { backgroundColor: '#E0A8A8' },
  actionButtonTextLabel: { color: '#fff', fontSize: 16, fontWeight: 'bold', letterSpacing: 0.5 },
  toggleLinkWrapper: { marginTop: 24, padding: 10 },
  contextToggleLinkText: { textAlign: 'center', color: '#555', fontSize: 14, fontWeight: '600' }
});