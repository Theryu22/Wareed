import React, { useEffect, useState, useRef } from 'react';
import { View, ScrollView, StyleSheet, Text, ActivityIndicator, TouchableOpacity } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';

// Hafar Al-Batin Hospitals with precise coordinates
const HAFAR_HOSPITALS = [
  {
    id: 1,
    name: 'مستشفى حفر الباطن العام',
    latitude: 28.4321,
    longitude: 45.9632,
    address: 'حي الملك فهد، حفر الباطن'
  },
  {
    id: 2,
    name: 'مستشفى الملك خالد',
    latitude: 28.4287,
    longitude: 45.9618,
    address: 'حي المروج، حفر الباطن'
  },
  {
    id: 3,
    name: 'مستشفى الولادة والأطفال',
    latitude: 28.4305,
    longitude: 45.9673,
    address: 'حي النزهة، حفر الباطن'
  },
  {
    id: 4,
    name: 'مستشفى القوات المسلحة',
    latitude: 28.4362,
    longitude: 45.9591,
    address: 'حي العزيزية، حفر الباطن'
  }
];

// Calculate distance between coordinates (in km)
const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

export default function HafarHospitalsMap() {
  const [location, setLocation] = useState(null);
  const [nearestHospitals, setNearestHospitals] = useState([]);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const map = useRef(null);
  const [attempt, setAttempt] = useState(0);
  const [browse, setBrowse] = useState(false);
  function choose(hospital) {
    setSelectedHospital(hospital);
    map.current?.animateToRegion({ latitude: hospital.latitude, longitude: hospital.longitude,
      latitudeDelta: 0.016, longitudeDelta: 0.016 }, 350);
  }

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        // Request location permission
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (!active) return;
        if (status !== 'granted') {
          setError('السماح بالوصول للموقع مطلوب لعرض المستشفيات القريبة');
          return;
        }

        // Get current location
        let { coords } = await Location.getCurrentPositionAsync({});
        if (!active) return;
        const userLocation = {
          latitude: coords.latitude,
          longitude: coords.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        };
        setLocation(userLocation);

        // Calculate distances to Hafar hospitals
        const hospitalsWithDistance = HAFAR_HOSPITALS.map(hospital => ({
          ...hospital,
          distance: getDistance(
            userLocation.latitude,
            userLocation.longitude,
            hospital.latitude,
            hospital.longitude
          )
        }));

        // Sort by distance
        const nearest = hospitalsWithDistance
          .sort((a, b) => a.distance - b.distance);

        setNearestHospitals(nearest);

      } catch (err) {
        setError('حدث خطأ في تحديد موقعك في حفر الباطن');
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [attempt]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#096980" />
        <Text style={styles.loadingText}>جاري البحث عن مستشفيات حفر الباطن القريبة...</Text>
      </View>
    );
  }

  if (error && !browse) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="warning" size={40} color="#f44336" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => { setLoading(true); setError(''); setAttempt(n => n + 1); }}
        >
          <Text style={styles.retryText}>حاول مرة أخرى</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.retryButton} onPress={() => {
          setNearestHospitals(HAFAR_HOSPITALS);
          setBrowse(true);
        }}>
          <Text style={styles.retryText}>تصفح المستشفيات بدون موقعي</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {(location || browse) && (
        <MapView
          ref={map} style={styles.map}
          initialRegion={{
            ...(location || HAFAR_HOSPITALS[0]),
            latitudeDelta: 0.1,
            longitudeDelta: 0.1,
          }}
          showsUserLocation={!!location}
          showsMyLocationButton={!!location}
        >
          {/* Hafar Al-Batin Hospitals */}
          {nearestHospitals.map(hospital => (
            <Marker
              key={hospital.id}
              coordinate={{
                latitude: hospital.latitude,
                longitude: hospital.longitude
              }}
              title={hospital.name}
              description={hospital.address}
              onPress={() => choose(hospital)}
            >
              <View style={[
                styles.hospitalMarker,
                selectedHospital?.id === hospital.id && styles.selectedHospitalMarker
              ]}>
                <Ionicons name="medical" size={24} color="#fff" />
              </View>
            </Marker>
          ))}

          {/* Line to selected hospital */}
          {location && selectedHospital && (
            <Polyline
              coordinates={[
                location,
                {
                  latitude: selectedHospital.latitude,
                  longitude: selectedHospital.longitude
                }
              ]}
              strokeColor="#f44336"
              strokeWidth={3}
              lineDashPattern={[5, 5]}
            />
          )}
        </MapView>
      )}

      {/* Hospital Selection Panel */}
      <ScrollView style={styles.hospitalsPanel} contentContainerStyle={{ padding: 15, paddingBottom: 30 }}>
        <Text style={styles.panelTitle}>مستشفيات حفر الباطن</Text>

        {nearestHospitals.map(hospital => (
          <TouchableOpacity
            key={hospital.id}
            style={[
              styles.hospitalItem,
              selectedHospital?.id === hospital.id && styles.selectedHospitalItem
            ]}
            onPress={() => choose(hospital)}
          >
            <Ionicons name="medical" size={20} color="#f44336" />
            <View style={styles.hospitalInfo}>
              <Text style={styles.hospitalName}>{hospital.name}</Text>
              <Text style={styles.hospitalAddress}>{hospital.address}</Text>
              <Text style={styles.hospitalDistance}>
                {location ? hospital.distance.toFixed(1) + ' كم تقريبًا بخط مستقيم' : 'عرض على الخريطة'}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f6fa',
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f6fa',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f3f6fa',
  },
  errorText: {
    fontSize: 16,
    color: '#333',
    marginTop: 10,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#096980',
    padding: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  userMarker: {
    backgroundColor: '#fff',
    padding: 5,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#096980',
  },
  hospitalMarker: {
    backgroundColor: '#f44336',
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#fff',
  },
  selectedHospitalMarker: {
    backgroundColor: '#4caf50',
    transform: [{ scale: 1.2 }],
  },
  hospitalsPanel: {
    flexGrow: 0,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    maxHeight: '40%',
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
    textAlign: 'right',
  },
  hospitalItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#f3f6fa',
  },
  selectedHospitalItem: {
    backgroundColor: '#e1f5fa',
    borderWidth: 1,
    borderColor: '#096980',
  },
  hospitalInfo: {
    flex: 1,
    marginRight: 10,
  },
  hospitalName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'right',
  },
  hospitalAddress: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  hospitalDistance: {
    fontSize: 12,
    color: '#096980',
    textAlign: 'right',
    marginTop: 3,
  },
});
