import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function PaymentScreen({ onBack }: any) {
  // Tracks whether 'Card' or 'Cash' is the active choice
  const [selectedMethod, setSelectedMethod] = useState<'Card' | 'Cash'>('Card');

  const handleSaveSelection = () => {
    Alert.alert("Success", `Payment method updated to: ${selectedMethod}`);
    if (onBack) onBack(); // Automatically returns to dashboard
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select Payment Method</Text>

      {/* Option 1: Electronic Card / M-Pesa Row */}
      <TouchableOpacity 
        style={[styles.card, selectedMethod === 'Card' && styles.selectedCard]} 
        onPress={() => setSelectedMethod('Card')}
      >
        <View style={styles.row}>
          <Ionicons name="card-outline" size={24} color={selectedMethod === 'Card' ? '#8B0000' : '#374151'} />
          <Text style={[styles.cardText, selectedMethod === 'Card' && styles.selectedText]}>
            Digital Card / Mobile Wallet
          </Text>
        </View>
        <Ionicons 
          name={selectedMethod === 'Card' ? "radio-button-on" : "radio-button-off"} 
          size={22} 
          color={selectedMethod === 'Card' ? '#8B0000' : '#888'} 
        />
      </TouchableOpacity>

      {/* Option 2: Cash Payment Row */}
      <TouchableOpacity 
        style={[styles.card, selectedMethod === 'Cash' && styles.selectedCard]} 
        onPress={() => setSelectedMethod('Cash')}
      >
        <View style={styles.row}>
          <Ionicons name="cash-outline" size={24} color={selectedMethod === 'Cash' ? '#8B0000' : '#374151'} />
          <Text style={[styles.cardText, selectedMethod === 'Cash' && styles.selectedText]}>
            Cash Payment
          </Text>
        </View>
        <Ionicons 
          name={selectedMethod === 'Cash' ? "radio-button-on" : "radio-button-off"} 
          size={22} 
          color={selectedMethod === 'Cash' ? '#8B0000' : '#888'} 
        />
      </TouchableOpacity>

      {/* Save Selection Button */}
      <TouchableOpacity style={styles.saveButton} onPress={handleSaveSelection}>
        <Text style={styles.saveButtonText}>Confirm Payment Selection</Text>
      </TouchableOpacity>

      {/* Back Button Wrapper */}
      <TouchableOpacity style={styles.backButton} onPress={onBack}>
        <Text style={styles.backButtonText}>Cancel & Go Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    justifyContent: 'center', 
    padding: 24, 
    backgroundColor: '#fff' 
  },
  title: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    marginBottom: 24, 
    textAlign: 'center', 
    color: '#333' 
  },
  card: { 
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20, 
    backgroundColor: '#f3f4f6', 
    borderRadius: 12, 
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#e5e7eb'
  },
  selectedCard: {
    borderColor: '#8B0000',
    backgroundColor: '#fff5f5',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardText: { 
    fontSize: 16, 
    color: '#374151',
    marginLeft: 12,
    fontWeight: '500'
  },
  selectedText: {
    color: '#8B0000',
    fontWeight: '700'
  },
  saveButton: { 
    backgroundColor: '#8B0000', 
    padding: 16, 
    borderRadius: 8, 
    alignItems: 'center', 
    marginTop: 24 
  },
  saveButtonText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
  backButton: { 
    borderWidth: 1,
    borderColor: '#888',
    padding: 16, 
    borderRadius: 8, 
    alignItems: 'center', 
    marginTop: 12 
  },
  backButtonText: { 
    color: '#666', 
    fontWeight: 'bold', 
    fontSize: 16 
  }
});