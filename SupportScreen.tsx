import React from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, SafeAreaView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SupportScreenProps {
  onBack: () => void;
}

export default function SupportScreen({ onBack }: SupportScreenProps) {
  const [email, setEmail] = React.useState('joseph.mayaka@yahoo.com');
  const [phone, setPhone] = React.useState('0101102400');
  const [issue, setIssue] = React.useState('');

  const alert = (message: string): void => {
    Alert.alert('Support', message);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFF' }}>
      <ScrollView contentContainerStyle={styles.container}>
        
        {/* Back Button Layout */}
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Ionicons name="arrow-back-outline" size={26} color="#800000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Account Support Portal</Text>

        {/* Form Fields */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Registered Account Email</Text>
          <TextInput 
            style={styles.input} 
            value={email} 
            onChangeText={setEmail}
            keyboardType="email-address"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Verified Contact Phone</Text>
          <TextInput 
            style={styles.input} 
            value={phone} 
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Describe your issue</Text>
          <TextInput 
            style={[styles.input, styles.textArea]} 
            placeholder="Tell us what you need help with (e.g., changing payment to cash)..." 
            placeholderTextColor="#888"
            multiline={true}
            numberOfLines={4}
            value={issue}
            onChangeText={setIssue}
          />
        </View>

        {/* Action Buttons */}
        <TouchableOpacity style={styles.submitButton} onPress={() => alert('Support message submitted!')}>
          <Text style={styles.submitButtonText}>Submit Support Message</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.callButton} onPress={() => alert('Calling support...')}>
          <Text style={styles.callButtonText}>Call Direct Help Line</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#FFF',
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingRight: 20,
    marginTop: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9F9F9',
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#800000',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 10,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  callButton: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#800000',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  callButtonText: {
    color: '#800000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});