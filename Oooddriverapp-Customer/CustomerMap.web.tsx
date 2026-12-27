import React from 'react';
import { View, Text } from 'react-native';

export const Marker = () => null;

export default function CustomerMap({ style }: any) {
  return (
    <View style={[style, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#e5e7eb' }]}>
      <Text>Map preview available on Android</Text>
    </View>
  );
}