import React, { useState, useRef } from 'react';
import { 
  View,
  SafeAreaView,
  TextInput,
  Text,
  TouchableOpacity,
  Animated,
  Dimensions,
  Image,
  ScrollView,
 StyleSheet,
  Platform,
} from 'react-native';

import MapView, { Marker } from './CustomerMap';import { Ionicons } from '@expo/vector-icons';

// Backend / Service integration path:
// Try one of these paths for your backend file:
// If the line above is red, change it to: '../../services/TripService'
// Local fallback for TripService to avoid missing module error during development
// In production replace with: import { TripService } from './services/TripService';
const TripService = {
  createTrip: async (payload: any) => {
    try {
      // Replace with your machine's local IP address or backend server URL
      const response = await fetch('http://172.18.96.1:8081/api/trips', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Server responded with an error');
      }

      return await response.json(); // Returns real data (like fare) from backend
    } catch (error) {
      console.error("TripService error:", error);
      throw error;
    }
  },
  getTripEstimateAndRadius: async (payload: any) => {
    return new Promise((resolve) => {
      setTimeout(() => resolve({ success: true, tripId: 'stubbed-trip-id-123' }), 1000);
    });
  }
};

// Local stub for trip estimation to avoid external './api' import.
// Replace or extend with real implementation as needed.
interface TripEstimate {
  distanceKm: number;
  durationMin: number;
  estimatedFare: number;
  radiusKm: number;
}

async function getTripEstimateAndRadius(params: { pickup: { latitude: number; longitude: number }; dropoff: { latitude: number; longitude: number }; searchRadiusKm: number }): Promise<TripEstimate> {
  // Simple placeholder logic: in real app call backend or use mapping API
  const distanceKm = 5; // default
  const durationMin = 12; // default
  const estimatedFare = Math.max(3, distanceKm * 1.5);
  const radiusKm = Math.min(50, distanceKm * 2);
  return { distanceKm, durationMin, estimatedFare, radiusKm };
}
// Constants matching your theme configuration
const BRAND_PRIMARY = '#000000';
const { width, height } = Dimensions.get('window');
const MENU_WIDTH = width * 0.75; // Sidebar drawer covers 75% of screen width
interface VehicleTier {
  id: string;
  name: string;
  multiplier: number;
  icon: string;
}
interface RideRequestDashboardProps {
  navigateToProfile: () => void;
  navigateToPayments: () => void;
  navigateToSupport: () => void;
  navigateToSettings: () => void;
  navigation: any;
}
const VEHICLE_CAROUSEL_DATA: VehicleTier[] = [
  { id: '1', name: 'jo-li Standard', multiplier: 1.0, icon: 'car' },
  { id: '2', name: 'jo-li Delivery Van', multiplier: 1.5, icon: 'bus' },
  { id: '3', name: 'jo-li Executive', multiplier: 2.2, icon: 'car-sport' },
];
export default function RideRequestDashboard({
  navigateToProfile,
  navigateToPayments,
  navigateToSupport,
  navigateToSettings,
  navigation // 👈 Add this line to access the navigation prop
}: RideRequestDashboardProps) {
  const [pickupText, setPickupText] = useState('');
  const [destinationText, setDestinationText] = useState('');
  const [selectedTier, setSelectedTier] = useState('1');
  // --- Price, Radius, and Coordinates States ---
  const [pickupCoords, setPickupCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [destinationCoords, setDestinationCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [tripPriceData, setTripPriceData] = useState<any>(null);
  const SEARCH_RADIUS_KM = 5; 

  const handleCalculateFare = async () => {
    if (!pickupCoords || !destinationCoords) {
      alert("Please select both pickup and dropoff locations on the map.");
      return;
    }

    setIsCalculating(true);
    const response = await getTripEstimateAndRadius({
      pickup: pickupCoords,
      dropoff: destinationCoords,
      searchRadiusKm: SEARCH_RADIUS_KM
    });
    setIsCalculating(false);

    if (response) {
      setTripPriceData(response);
    } else {
      alert("Failed to calculate fare. Please check your backend network connection.");
    }
  };
  // ---------------------------------------------

  // Menu Animation State Controls
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const slideAnim = useRef(new Animated.Value(-MENU_WIDTH)).current; // Starts completely hidden to the left

  const toggleMenu = () => {
    const toValue = isMenuOpen ? -MENU_WIDTH : 0;
    
    Animated.timing(slideAnim, {
      toValue: toValue,
      duration: 250,
      useNativeDriver: true,
    }).start();

    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <View style={styles.dashboardWrapper}>
      
      {/* 1. Underlying Base Layer Map Canvas Rendering */}
     {MapView ? (
        <MapView
          style={styles.fullScreenCanvas}
          initialRegion={{
            latitude: -1.2921, // Centered on Nairobi
            longitude: 36.8219,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          }}
        >
          {/* Example pin drop instance */}
          {Marker && <Marker coordinate={{ latitude: -1.2921, longitude: 36.8219 }} />}
        </MapView>
      ) : (
        <View style={[styles.fullScreenCanvas, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#e5e7eb' }]}>
          <Text>Map preview available on Android</Text>
        </View>
      )}

      {/* 2. Floating Header Navigation & Input Forms Stack Container */}
      <SafeAreaView style={styles.addressFormCardContainer} pointerEvents="box-none">
        {/* Floating Round Hamburger Sidebar Trigger Toggle */}
        <TouchableOpacity 
          style={styles.hamburgerButton} 
          onPress={toggleMenu}
          activeOpacity={0.8}
        >
          <Ionicons name="menu" size={26} color="black" />
        </TouchableOpacity>

        {/* Inputs Content Fields Wrapper Base */}
        <View style={styles.inputsCardWrapper}>
          <TextInput
            style={styles.addressFormInputField}
            placeholder="Enter Origin Pick-up Point Location"
            placeholderTextColor="#888"
            value={pickupText}
            onChangeText={setPickupText}
          />
          <TextInput
            style={[styles.addressFormInputField, { marginTop: 10 }]}
            placeholder="Where to?"
            placeholderTextColor="#888"
            value={destinationText}
            onChangeText={setDestinationText}
          />
        </View>
      </SafeAreaView>

      {/* 3. Bottom Application Execution Vehicle Selection Tiers Drawer Panel */}
      <View style={styles.bottomExecutionStickyPanel}>
        <Text style={styles.panelSectionTitle}>Available Transport Tiers</Text>
        
        {/* Horizontal Vehicle Option Selector Node Map list slider stream */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselScrollWrapper}
        >
          {VEHICLE_CAROUSEL_DATA.map((tier) => {
            const isSelected = selectedTier === tier.id;
            return (
              <TouchableOpacity
                key={tier.id}
                onPress={() => setSelectedTier(tier.id)}
                style={[
                  styles.tierSelectionTabCard,
                  isSelected && styles.selectedActiveTabStroke
                ]}
              >
                <Ionicons 
                  name={tier.icon as any} 
                  size={32} 
                  color={isSelected ? BRAND_PRIMARY : '#555'} 
                />
                <Text style={styles.tierCardLabelTitle}>{tier.name}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <TouchableOpacity
          style={styles.primaryDispatchExecutionButton}
          onPress={async () => {
            // 1. Create temporary coordinates to pass the map validation check
            const testPickup = { latitude: -1.2921, longitude: 36.8219 };
            const testDropoff = { latitude: -1.2189, longitude: 36.7911 };

            try {
              const response = await getTripEstimateAndRadius({
                pickup: testPickup,
                dropoff: testDropoff,
                searchRadiusKm: SEARCH_RADIUS_KM,
              });

              if (response && response.estimatedFare !== undefined) {
                setTripPriceData({
                  fare: response.estimatedFare,
                  distance: `${response.distanceKm} km`,
                  duration: `${response.durationMin} mins`,
                });
                alert(`Ride Requested Successfully!\n\nTotal Fare: KSh ${response.estimatedFare}`);
              } else {
                alert("Failed to compute fare from the estimation service.");
              }
            } catch (error) {
              console.error("Backend Error:", error);
              alert("Network error connecting to backend.");
            }
          }}>
          <Text style={styles.dispatchActionLabelButtonText}>REQUEST JO-LI RIDE</Text>
        </TouchableOpacity>
      </View>

      {/* ============================================================== */}
      {/* 4. OVERLAY MENU CORE ARCHITECTURE BLOCK                         */}
      {/* ============================================================== */}
      
      {/* Absolute Backdrop Dark Tint Shading Overlay layer element */}
      {isMenuOpen && (
        <TouchableOpacity 
          style={styles.backdrop} 
          activeOpacity={1} 
          onPress={toggleMenu} 
        />
      )}

      {/* Animated Slide Out Drawer Container Component */}
      <Animated.View style={[styles.menuContainer, { transform: [{ translateX: slideAnim }] }]}>
        <SafeAreaView style={{ flex: 1 }}>
          
          {/* Top Profile Header Block Layout */}
          <View style={styles.profileHeader}>
            <Image 
              source={{ uri: 'https://unsplash.com' }} 
              style={styles.avatar} 
            />
            <Text style={styles.userName}>Alex Driver</Text>
            
            {/* Live Interactive Rating Indicator Row */}
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={15} color="#FFD700" />
              <Text style={styles.ratingText}>4.95 Rating</Text>
            </View>
          </View>

          {/* Navigation Action Links Stream Content Block */}
          <ScrollView style={styles.menuItemsList} showsVerticalScrollIndicator={false}>
            
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                toggleMenu();
                navigateToProfile();
              }}
            >
              <Ionicons name="person-outline" size={22} color="#333" />
              <Text style={styles.menuItemText}>Profile</Text>
            </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={navigateToSupport}>
          <Ionicons name="help-circle-outline" size={22} color="#333" />
          <Text style={styles.menuItemText}>Support</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={navigateToSettings}>
          <Ionicons name="settings-outline" size={22} color="#333" />
          <Text style={styles.menuItemText}>Settings</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem} onPress={() => {}}>
          <Ionicons name="bookmark-outline" size={22} color="#333" />
          <Text style={styles.menuItemText}>Saved Places</Text>
        </TouchableOpacity>


          </ScrollView>
        </SafeAreaView>
      </Animated.View>

    </View>
  );
}
const styles = StyleSheet.create({
  dashboardWrapper: {
    flex: 1,
    backgroundColor: '#fff',
  },
  fullScreenCanvas: {
    width: width,
    height: height,
    ...StyleSheet.absoluteFillObject,
  },
  addressFormCardContainer: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    zIndex: 10, // Elevates inputs and button on iOS
  },
  hamburgerButton: {
    backgroundColor: '#fff',
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    elevation: 8, // High elevation ensures it stays above the map on Android
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.27,
    shadowRadius: 4.65,
  },
  inputsCardWrapper: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  addressFormInputField: {
    backgroundColor: '#F5F5F5',
    padding: 14,
    borderRadius: 8,
    fontSize: 15,
    color: '#000',
  },
  bottomExecutionStickyPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  panelSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
    marginHorizontal: 20,
    marginBottom: 15,
  },
  carouselScrollWrapper: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  tierSelectionTabCard: {
    width: 140,
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 16,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#F8F9FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedActiveTabStroke: {
    borderColor: BRAND_PRIMARY,
    backgroundColor: '#FFF5F5',
  },
  tierCardLabelTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginTop: 8,
    textAlign: 'center',
  },
  primaryDispatchExecutionButton: {

backgroundColor: BRAND_PRIMARY,
padding: 18,
alignItems: 'center',
justifyContent: 'center',
marginHorizontal: 20,
marginBottom: 25,
borderRadius: 12,
},
dispatchActionLabelButtonText: {
color: '#fff',
fontSize: 16,
fontWeight: 'bold',
letterSpacing: 0.5,
},
// Menu Structural Styling Rules definitions
backdrop: {
...StyleSheet.absoluteFillObject,
backgroundColor: 'rgba(0,0,0,0.5)',
zIndex: 90, // Positioned safely above map layer
elevation: 90,
},
menuContainer: {
position: 'absolute',
left: 0,
top: 0,
bottom: 0,
    width: width * 0.75,
backgroundColor: '#fff',
zIndex: 100, // Highest layer index position element stack
elevation: 100,
paddingHorizontal: 20,
borderTopRightRadius: 24,
borderBottomRightRadius: 24,
},
profileHeader: {
alignItems: 'center',
paddingVertical: 35,
borderBottomWidth: 1,
borderBottomColor: '#F0F0F0',
},
avatar: {
width: 86,
height: 86,
borderRadius: 43,
backgroundColor: '#E1E1E1',
},
userName: {
fontSize: 19,
fontWeight: 'bold',
marginTop: 12,
color: '#111',
},
ratingRow: {
flexDirection: 'row',
alignItems: 'center',
backgroundColor: '#F5F5F5',
paddingHorizontal: 12,
paddingVertical: 5,
borderRadius: 20,
marginTop: 8,
},
ratingText: {
fontSize: 13,
marginLeft: 5,
fontWeight: '700',
color: '#555',
},
menuItemsList: {
marginTop: 15,
},
menuItem: {
flexDirection: 'row',
alignItems: 'center',
paddingVertical: 16,
borderBottomWidth: 0.5,
borderBottomColor: '#FAFAFA',
},
menuItemText: {
fontSize: 16,
marginLeft: 18,
color: '#333',
fontWeight: '500',
},
});

