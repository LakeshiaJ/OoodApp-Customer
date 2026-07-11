import { db } from './firebaseConfig'; // Adjust path to where your firebaseConfig lives
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
}

export interface TripEstimateRequest {
  pickup: LocationCoordinates;
  dropoff: LocationCoordinates;
  searchRadiusKm: number; 
}

/**
 * Utility helper to calculate straight-line bounding box offsets for radial distances.
 * (In production, use geofire-common library or check a defined bounding box square).
 */
const getCoordinateBoundingBox = (center: LocationCoordinates, radiusKm: number) => {
  const kmPerDegreeLat = 111.1;
  const kmPerDegreeLng = 111.1 * Math.cos(center.latitude * (Math.PI / 180));

  const latOffset = radiusKm / kmPerDegreeLat;
  const lngOffset = radiusKm / kmPerDegreeLng;

  return {
    minLat: center.latitude - latOffset,
    maxLat: center.latitude + latOffset,
    minLng: center.longitude - lngOffset,
    maxLng: center.longitude + lngOffset,
  };
};

export const PPgetTripEstimateAndRadius = async (payload: TripEstimateRequest) => {
  try {
    // 1. Fetch dynamic pricing rates securely from Firestore configuration doc
    const pricingDocRef = doc(db, 'pricing_settings', 'default_rates');
    const pricingSnapshot = await getDoc(pricingDocRef);
    
    if (!pricingSnapshot.exists()) {
      console.error("Pricing settings documentation missing in Firestore!");
      return { success: false, message: "Pricing profile misconfigured." };
    }

    const rates = pricingSnapshot.data();
    const BASE_FARE = rates.base_fare || 100;
    const PER_KM_RATE = rates.per_km_rate || 40;
    const PER_MINUTE_RATE = rates.per_minute_rate || 5;

    // 2. Compute rough distance calculation (Haversine formula approximation)
    const R = 6371; // Earth's radius in km
    const dLat = (payload.dropoff.latitude - payload.pickup.latitude) * Math.PI / 180;
    const dLon = (payload.dropoff.longitude - payload.pickup.longitude) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(payload.pickup.latitude * Math.PI / 180) * Math.cos(payload.dropoff.latitude * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distanceKm = R * c; 

    // Assume average urban speed of 30 km/h to approximate trip duration minutes safely
    const durationMinutes = (distanceKm / 30) * 60;

    // 3. Compute ultimate fare based on configured parameters
    const totalFare = BASE_FARE + (distanceKm * PER_KM_RATE) + (durationMinutes * PER_MINUTE_RATE);

    // 4. Query Firebase for active drivers inside geographical search boundary limits
    const bounds = getCoordinateBoundingBox(payload.pickup, payload.searchRadiusKm);
    const driversRef = collection(db, 'active_drivers');
    
    // Request online drivers matching spatial query criteria boundaries
    const driversQuery = query(
      driversRef,
      where('status', '==', 'ONLINE')
    );
    
    const querySnapshot = await getDocs(driversQuery);
    let nearbyDriversCount = 0;

    querySnapshot.forEach((doc) => {
      const driverData = doc.data();
      const [driverLat, driverLng] = driverData.l || [0, 0];
      
      // Filter manually inside bounding grid array
      if (
        driverLat >= bounds.minLat && driverLat <= bounds.maxLat &&
        driverLng >= bounds.minLng && driverLng <= bounds.maxLng
      ) {
        nearbyDriversCount++;
      }
    });

    return {
      success: true,
      estimatedFare: Math.round(totalFare),
      distanceKm: parseFloat(distanceKm.toFixed(1)),
      durationMinutes: Math.round(durationMinutes),
      currency: "KES",
      nearbyDriversCount: nearbyDriversCount
    };

  } catch (error) {
    console.error("Firebase dynamic computation error:", error);
    return { success: false, message: "Network database transaction failed." };
  }
};