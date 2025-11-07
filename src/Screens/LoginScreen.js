import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  Modal,
} from 'react-native';
import { CommonActions } from '@react-navigation/native';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import auth from '@react-native-firebase/auth';
import { useDispatch } from 'react-redux';
import { login } from '../store/userSlice';
import messaging from '@react-native-firebase/messaging';
//497381754521-gr1rvp2n1d2bff1edrkqn83qvv774a7j.apps.googleusercontent.com
const LoginScreen=({ navigation })=> {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showModal, setShowModal] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    GoogleSignin.configure({
      webClientId:
        '465012200615-5mj2i6i5li8l4c265p92j4s1fcqn0uk0.apps.googleusercontent.com',
      offlineAccess: true,
    });
  }, []);

  const handleLogin = () => {
    if (email === 'user@example.com' && password === '123') {
      dispatch(login({ email }));
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Main' }],
        })
      );
      navigation.navigate('Home');
    } else {
      Alert.alert('Error', 'Invalid email or password');
    }
  };

const handleGoogleLogin = async () => {
  
  console.log('🔵 Google login started');
  try {
    // Step 1: Check Google Play Services
    console.log('🟣 Checking Google Play Services availability...');
    await GoogleSignin.hasPlayServices({
      showPlayServicesUpdateDialog: true,
    });
    console.log('✅ Play Services available');

    // Step 2: Open Google Sign-In
    console.log('🟡 Opening Google Sign-In prompt...');
    const userInfo = await GoogleSignin.signIn();
    console.log('✅ Google user info received:', userInfo);

    // Step 3: Get Tokens
    console.log('🟢 Getting Google tokens...');
    const { idToken } = await GoogleSignin.getTokens();
    console.log('✅ ID Token received:', idToken ? 'Available' : 'Missing');

    // Step 4: Create Firebase Credential
    console.log('🟠 Creating Firebase credential...');
    const googleCredential = auth.GoogleAuthProvider.credential(idToken);

    // Step 5: Sign in to Firebase
    console.log('🟣 Signing in to Firebase using Google credential...');
    const userCredential = await auth().signInWithCredential(googleCredential);
    console.log('✅ Firebase sign-in successful!');
    console.log('👤 Firebase User:', {
      email: userCredential.user.email,
      displayName: userCredential.user.displayName,
      uid: userCredential.user.uid,
    });

    // Step 6: Get FCM Token to check Firebase Messaging connection

    // Step 7: Dispatch user info to Redux
    console.log('🟢 Dispatching user info to Redux store...');
    dispatch(login({ email: userCredential.user.email, ...userCredential.user }));

    // Step 8: Navigate to Home
    console.log('🚀 Navigation triggered — moving to Home screen');
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Main' }],
      }),
    );
    navigation.navigate('Home');

    console.log('✅ Google login process completed successfully!');
  } catch (error) {
    console.log('❌ Google login error occurred:', error);

    if (error.code === statusCodes.SIGN_IN_CANCELLED) {
      Alert.alert('Cancelled', 'User cancelled the login process');
    } else if (error.code === statusCodes.IN_PROGRESS) {
      Alert.alert('In Progress', 'Sign in is in progress already');
    } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      Alert.alert('Error', 'Play Services not available');
    } else {
      Alert.alert('Error', 'Something went wrong during login');
    }
  }
};


  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.background} />

      <TouchableOpacity style={styles.keyIconContainer} onPress={() => setShowModal(true)}>
        <Text style={styles.keyIcon}>🔑</Text>
      </TouchableOpacity>

      <View style={styles.logoContainer}>
        <Text style={styles.bigE}>E</Text>
        <Text style={styles.smallCommerce}>commerce</Text>
      </View>
      <Text style={styles.title}>Welcome Back!</Text>
      <Text style={styles.subtitle}>Sign in to continue shopping</Text>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="user@example.com"
          placeholderTextColor="#aaa"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter password"
          placeholderTextColor="#aaa"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
      </View>

      <TouchableOpacity style={styles.forgotContainer}>
        <Text style={styles.forgotText}>Forgot Password?</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
        <Text style={styles.loginButtonText}>Login</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.googleButton} onPress={handleGoogleLogin}>
        <Image
          source={{
            uri: 'https://upload.wikimedia.org/wikipedia/commons/4/4a/Logo_2013_Google.png',
          }}
          style={styles.googleIcon}
        />
        <Text style={styles.googleText}>Continue with Google</Text>
      </TouchableOpacity>

      <View style={styles.signupContainer}>
        <Text style={styles.signupText}>Don't have an account? </Text>
        <TouchableOpacity>
          <Text style={styles.signupLink}>Sign Up</Text>
        </TouchableOpacity>
      </View>

      <Modal
  animationType="fade"
  transparent={true}
  visible={showModal}
  onRequestClose={() => setShowModal(false)}
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalContainer}>
      <Text style={styles.modalTitle}>Default Login Credentials</Text>
      <Text style={styles.modalText}>📧 Email: user@example.com</Text>
      <Text style={styles.modalText}>🔐 Password: 123</Text>

      <TouchableOpacity
        style={styles.modalButton}
        onPress={() => {
          setEmail('user@example.com');
          setPassword('123');
          setShowModal(false);
        }}
      >
        <Text style={styles.modalButtonText}>Enter</Text>
      </TouchableOpacity>
    </View>
  </View>
</Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#4a00e0',
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#4a00e0',
  },
  keyIconContainer: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
  },
  keyIcon: {
    fontSize: 28,
    color: '#fff',
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 80,
    marginBottom: 40,
  },
  bigE: {
    fontSize: 100,
    fontWeight: '900',
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 5,
  },
  smallCommerce: {
    fontSize: 28,
    color: '#fff',
    fontWeight: '300',
    marginTop: -18,
    letterSpacing: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    opacity: 0.9,
    marginBottom: 40,
  },
  inputContainer: {
    width: '85%',
    alignSelf: 'center',
    marginBottom: 20,
  },
  label: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    color: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  forgotContainer: {
    alignSelf: 'center',
    marginBottom: 30,
  },
  forgotText: {
    color: '#fff',
    fontSize: 14,
    opacity: 0.8,
  },
  loginButton: {
    backgroundColor: '#fff',
    width: '85%',
    alignSelf: 'center',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  loginButtonText: {
    color: '#4a00e0',
    fontSize: 18,
    fontWeight: 'bold',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    width: '85%',
    alignSelf: 'center',
    paddingVertical: 14,
    borderRadius: 30,
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    marginBottom: 20,
  },
  googleIcon: {
    width: 22,
    height: 22,
    marginRight: 10,
  },
  googleText: {
    color: '#4a00e0',
    fontSize: 16,
    fontWeight: '600',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  signupText: {
    color: '#fff',
    fontSize: 15,
    opacity: 0.8,
  },
  signupLink: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 25,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4a00e0',
    marginBottom: 10,
  },
  modalText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
  modalButton: {
    marginTop: 15,
    backgroundColor: '#4a00e0',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 25,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default LoginScreen;