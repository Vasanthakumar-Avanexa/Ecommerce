// Screens/BarcodeScannerScreen.js
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  FlatList,
  Modal,
  ActivityIndicator,
  Linking,
  AppState,
} from 'react-native';
import { Camera, useCameraDevices, useCodeScanner } from 'react-native-vision-camera';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../api/productApi';
import { addScanHistory } from '../store/userSlice';
import { selectScanHistory } from '../store/selectors';

const BarcodeScannerScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const camera = useRef(null);

  // FIX: Use filtered back camera
  const devices = useCameraDevices('back');
  const device = devices[0]; // First back camera

  const [permissionStatus, setPermissionStatus] = useState('checking');
  const [flashlightOn, setFlashlightOn] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const scanHistory = useSelector(selectScanHistory);

  // ==================== PERMISSION HANDLING ====================

  useEffect(() => {
    checkCameraPermission();
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        console.log('App in foreground - rechecking permission...');
        checkCameraPermission();
      }
    });
    return () => subscription.remove();
  }, []);

  const checkCameraPermission = async () => {
    try {
      const status = await Camera.getCameraPermissionStatus();
      console.log('Camera permission status:', status);

      if (status === 'authorized' || status === 'granted') {
        setPermissionStatus('granted');
      } else if (status === 'not-determined') {
        requestCameraPermission();
      } else {
        setPermissionStatus('denied');
      }
    } catch (error) {
      console.error('Permission check failed:', error);
      setPermissionStatus('denied');
    }
  };

  const requestCameraPermission = async () => {
    setPermissionStatus('requesting');
    try {
      const newStatus = await Camera.requestCameraPermission();
      console.log('Permission request result:', newStatus);
      if (newStatus === 'authorized' || newStatus === 'granted') {
        setPermissionStatus('granted');
      } else {
        setPermissionStatus('denied');
      }
    } catch (error) {
      console.error('Permission request failed:', error);
      setPermissionStatus('denied');
    }
  };

  // ==================== BARCODE SCANNING ====================

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13', 'upc-a', 'code-128', 'code-39'],
    onCodeScanned: (codes) => {
      const barcode = codes[0]?.value;
      if (!barcode) return;

      console.log('Scanned barcode:', barcode);
      dispatch(addScanHistory(barcode));
      fetchProductByBarcode(barcode);
    },
  });

  const fetchProductByBarcode = async (barcode) => {
    try {
      console.log('Fetching product for:', barcode);
      const result = await fetchProducts(1, barcode);
      const product = result?.data?.data?.[0];

      if (product) {
        navigation.navigate('ProductView', { product });
      } else {
        Alert.alert('Not Found', `No product found for barcode: ${barcode}`);
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      Alert.alert('Error', 'Failed to fetch product details');
    }
  };

  // ==================== UI HANDLERS ====================

  const toggleFlashlight = () => setFlashlightOn(prev => !prev);

  const handleOpenSettings = () => {
    Alert.alert(
      'Camera Permission Required',
      'Please enable camera access in your device settings to use the barcode scanner.',
      [
        { text: 'Cancel', style: 'cancel', onPress: () => navigation.goBack() },
        { text: 'Open Settings', onPress: () => Linking.openSettings() },
      ]
    );
  };

  // ==================== RENDER STATES ====================

  if (permissionStatus === 'checking' || permissionStatus === 'requesting') {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4a00e0" />
        <Text style={styles.loadingText}>
          {permissionStatus === 'checking' ? 'Checking camera permission...' : 'Requesting camera access...'}
        </Text>
      </View>
    );
  }

  if (permissionStatus === 'denied') {
    return (
      <View style={styles.centerContainer}>
        <MaterialIcons name="camera-alt-off" size={80} color="#888" />
        <Text style={styles.deniedTitle}>Camera Access Required</Text>
        <Text style={styles.deniedText}>
          This app needs camera access to scan barcodes. Please grant permission in your device settings.
        </Text>
        <TouchableOpacity style={styles.settingsBtn} onPress={handleOpenSettings}>
          <Text style={styles.settingsBtnText}>Open Settings</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.centerContainer}>
        <MaterialIcons name="error-outline" size={80} color="#888" />
        <Text style={styles.errorTitle}>Camera Not Available</Text>
        <Text style={styles.errorText}>
          No camera device found on this device.
        </Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ==================== MAIN CAMERA UI ====================

  return (
    <View style={styles.container}>
      <Camera
        ref={camera}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        codeScanner={codeScanner}
        torch={flashlightOn ? 'on' : 'off'}
        resizeMode="cover"
      />

      <View style={styles.overlay}>
        <Text style={styles.instruction}>Scan a product barcode</Text>
        <View style={styles.scannerFrame} />
      </View>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.iconBtn} onPress={toggleFlashlight}>
          <MaterialIcons
            name={flashlightOn ? 'flashlight-on' : 'flashlight-off'}
            size={28}
            color="#fff"
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.iconBtn} onPress={() => setShowHistory(true)}>
          <MaterialIcons name="history" size={28} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
          <MaterialIcons name="close" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      <Modal visible={showHistory} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Recent Scans</Text>
            <FlatList
              data={scanHistory}
              keyExtractor={(_, i) => i.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.historyItem}
                  onPress={() => {
                    setShowHistory(false);
                    fetchProductByBarcode(item);
                  }}
                >
                  <Text style={styles.historyText} numberOfLines={1}>{item}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text style={styles.emptyHistory}>No scans yet</Text>}
            />
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setShowHistory(false)}>
              <Text style={styles.modalCloseBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// ==================== STYLES ====================

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    padding: 20,
  },
  loadingText: { color: '#fff', fontSize: 18, marginTop: 16, textAlign: 'center' },
  deniedTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginTop: 20, marginBottom: 12, textAlign: 'center' },
  deniedText: { color: '#ccc', fontSize: 16, textAlign: 'center', marginBottom: 30, lineHeight: 24, paddingHorizontal: 20 },
  errorTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginTop: 20, marginBottom: 12, textAlign: 'center' },
  errorText: { color: '#ccc', fontSize: 16, textAlign: 'center', marginBottom: 30, lineHeight: 24, paddingHorizontal: 20 },
  settingsBtn: { backgroundColor: '#4a00e0', paddingVertical: 14, paddingHorizontal: 40, borderRadius: 12, marginBottom: 12 },
  settingsBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  backBtn: { paddingVertical: 14, paddingHorizontal: 40 },
  backBtnText: { color: '#888', fontSize: 16 },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  instruction: {
    color: '#fff',
    fontSize: 18,
    marginBottom: 20,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  scannerFrame: { width: 250, height: 250, borderWidth: 3, borderColor: '#4a00e0', borderRadius: 16 },
  bottomBar: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.7)' },
  iconBtn: { padding: 12, borderRadius: 8 },
  modalOverlay: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.8)' },
  modalContent: { backgroundColor: '#fff', margin: 20, borderRadius: 16, padding: 20, maxHeight: '70%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, textAlign: 'center', color: '#333' },
  historyItem: { padding: 14, borderBottomWidth: 1, borderBottomColor: '#eee' },
  historyText: { fontSize: 16, color: '#4a00e0' },
  emptyHistory: { textAlign: 'center', color: '#888', padding: 20, fontSize: 16 },
  modalCloseBtn: { alignItems: 'center', padding: 14, marginTop: 16, backgroundColor: '#4a00e0', borderRadius: 12 },
  modalCloseBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});

export default BarcodeScannerScreen;