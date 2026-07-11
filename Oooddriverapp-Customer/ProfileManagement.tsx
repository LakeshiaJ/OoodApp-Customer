import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View, Image, Alert } from 'react-native';
// @ts-ignore: expo-image-picker may not provide type declarations in this project
import * as ImagePicker from 'expo-image-picker';
import { doc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import type { FirebaseStorage } from 'firebase/storage';
// @ts-ignore: firebaseConfig.js may not provide TS module declarations
const { auth, db, storage } = require('../firebaseConfig');

interface ProfileProps {
  onComplete: () => void;
}

export default function ProfileManagement({ onComplete }: ProfileProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const pickImage = async () => {
    const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!granted) return Alert.alert("Permission Denied", "Gallery access is required.");
    
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!name || !phone) return Alert.alert("Error", "Please fill in all profile fields.");
    setSaving(true);

    try {
      const user = auth.currentUser;
      if (!user) return;
      let profileUrl = '';

      if (imageUri) {
        const response = await fetch(imageUri);
        const blob = await response.blob();
        const fileRef = ref(storage, `customer_profiles/${user.uid}.jpg`);
        await uploadBytes(fileRef, blob);
        profileUrl = await getDownloadURL(fileRef);
      }

      // Save explicitly into the dedicated 'customers' collection with explicit client rbac roles
      await setDoc(doc(db, "customers", user.uid), {
        uid: user.uid,
        role: "customer", 
        name,
        phoneNumber: phone,
        email: user.email,
        profileImage: profileUrl,
        profileCompleted: true,
        createdAt: new Date().toISOString()
      });

      onComplete(); // Triggers App.tsx to transition into the map layout immediately
    } catch (error: any) {
      Alert.alert("Error saving profile", error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Complete Your Profile</Text>
      
      <TouchableOpacity onPress={pickImage} style={styles.imageFrame}>
        {imageUri ? <Image source={{ uri: imageUri }} style={styles.image} /> : <Text style={styles.imageText}>Upload Photo</Text>}
      </TouchableOpacity>

      <TextInput style={styles.input} placeholder="Full Name" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

      <TouchableOpacity style={styles.button} onPress={handleSave} disabled={saving}>
        <Text style={styles.buttonText}>{saving ? "Saving..." : "Proceed to App"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 30 },
  imageFrame: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center', marginBottom: 24, overflow: 'hidden', borderWidth: 1, borderColor: '#DDD' },
  image: { width: 120, height: 120 },
  imageText: { color: '#888', fontSize: 14 },
  input: { width: '100%', borderWidth: 1, borderColor: '#E0E0E0', padding: 16, borderRadius: 12, marginBottom: 16 },
  button: { width: '100%', backgroundColor: '#222', padding: 16, borderRadius: 12, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});