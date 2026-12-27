import React from 'react';
import MapView, { Marker, MapViewProps } from 'react-native-maps';

export { Marker };

export default function CustomerMap(props: MapViewProps) {
  return <MapView {...props} />;
}