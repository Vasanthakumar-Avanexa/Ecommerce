import React, { useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  Platform,
  StatusBar,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { removeFromCart, updateCartQuantity, clearCart, placeOrder } from '../store/userSlice';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import RazorpayCheckout from 'react-native-razorpay';

export default function CartScreen({ navigation }) {
  const dispatch = useDispatch();
  const cart = useSelector(state => state.user.cart);
  const [coupon, setCoupon] = React.useState('');
  const [discount, setDiscount] = React.useState(0);

  const DUMMY_AMOUNT = 1299;

  const handleRemove = (productId) => {
    Alert.alert('Remove Item', 'Are you sure?', [
      { text: 'Cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => dispatch(removeFromCart(productId)) },
    ]);
  };

  const handleQuantity = (productId, quantity) => {
    if (quantity > 0) dispatch(updateCartQuantity({ productId, quantity }));
  };

  const handleApplyCoupon = () => {
    if (coupon.trim().toLowerCase() === 'save10') {
      setDiscount(DUMMY_AMOUNT * 0.1);
      console.log('Coupon applied: save10 → Discount: ₹', DUMMY_AMOUNT * 0.1);
    } else {
      setDiscount(0);
      console.log('Invalid coupon');
    }
  };

  const openProduct = (item) => {
    navigation.navigate('ProductView', { product: item });
  };
const handleBuyNow = () => {
  const finalAmount = DUMMY_AMOUNT - discount;
  if (finalAmount <= 0) {
    console.log('Payment failed: Invalid amount');
    return Alert.alert('Error', 'Invalid amount');
  }

  console.log('Starting payment...');
  console.log('Amount: ₹', finalAmount);
  console.log('Cart items:', cart);

  const options = {
    key: 'rzp_test_1DP5mmOlF5G5ag',
    amount: Math.round(finalAmount * 100),
    currency: 'INR',
    name: 'E-commerce Demo',
    description: 'Test Payment',
    prefill: {
      email: 'test@razorpay.com',
      contact: '9999999999',
      name: 'Test User',
    },
    theme: { color: '#4a00e0' },
    modal: {
      ondismiss: () => {
        console.log('Payment cancelled by user');
        Alert.alert('Cancelled', 'Payment was cancelled by user.');
      },
    },
  };

  RazorpayCheckout.open(options)
    .then((data) => {
      console.log('Payment Success! ID:', data.razorpay_payment_id);

      dispatch(placeOrder({
        paymentId: data.razorpay_payment_id,
        totalAmount: finalAmount,
      }));

      console.log('Order placed. Cart cleared. Navigating to Orders...');

      Alert.alert(
        'Order Confirmed!',
        `Payment ID: ${data.razorpay_payment_id}\nTotal: ₹${finalAmount.toFixed(2)}`,
        [
          {
            text: 'View Orders',
            onPress: () => {
              console.log('Navigating to Orders...');
              navigation.navigate('Orders');
            },
          },
        ]
      );
    })
    .catch((error) => {
      console.log('Payment Failed:', error);
      if (error.code === '0') {
        Alert.alert('Cancelled', 'You cancelled the payment.');
      } else {
        Alert.alert('Failed', error.description || 'Payment failed');
      }
    });
};
  if (!cart.length) {
    return (
      <View style={[styles.emptyContainer, { paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0 }]}>
        <MaterialIcons name="shopping-cart" size={64} color="#bbb" style={{ marginBottom: 18 }} />
        <Text style={styles.emptyText}>Your cart is empty</Text>
        <TouchableOpacity style={styles.ctaBtn} onPress={() => navigation.navigate('Home')}>
          <Text style={styles.ctaText}>Continue Shopping</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0 }]}>
      <FlatList
        data={cart}
        keyExtractor={item => String(item.productId || item.id || item._id)}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.cartItem} onPress={() => openProduct(item)}>
            {item.imageUrls === null ? (
              <View style={[styles.cartImage, { justifyContent: 'center', alignItems: 'center' }]}>
                <MaterialIcons name="image-not-supported" size={48} color="#bbb" />
              </View>
            ) : (
              <Image
                source={{ uri: (item.imageUrls?.front) || item.imageUrl || 'https://via.placeholder.com/150' }}
                style={styles.cartImage}
                resizeMode="contain"
              />
            )}
            <View style={styles.cartInfo}>
              <Text style={styles.cartName}>{item.title || item.name}</Text>
              <Text style={styles.cartPrice}>₹{(item.price || item.sellingPrice || 0).toFixed(2)}</Text>
              <View style={styles.qtyRow}>
                <TouchableOpacity onPress={(e) => { e.stopPropagation(); handleQuantity(item.productId, item.quantity - 1); }} style={styles.qtyBtn}>
                  <Text style={styles.qtyBtnText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.qtyText}>{item.quantity}</Text>
                <TouchableOpacity onPress={(e) => { e.stopPropagation(); handleQuantity(item.productId, item.quantity + 1); }} style={styles.qtyBtn}>
                  <Text style={styles.qtyBtnText}>+</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity onPress={(e) => { e.stopPropagation(); handleRemove(item.productId); }} style={styles.removeBtn}>
                <Text style={styles.removeBtnText}>Remove</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
        ListFooterComponent={
          <View style={styles.footer}>
            <View style={styles.couponRow}>
              <TextInput
                style={styles.couponInput}
                placeholder="Coupon code"
                value={coupon}
                onChangeText={setCoupon}
              />
              <TouchableOpacity style={styles.applyBtn} onPress={handleApplyCoupon}>
                <Text style={styles.applyBtnText}>Apply</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.breakdown}>
              <Text style={styles.breakdownText}>Subtotal: ₹{DUMMY_AMOUNT.toFixed(2)}</Text>
              <Text style={styles.breakdownText}>Discount: -₹{discount.toFixed(2)}</Text>
              <Text style={styles.breakdownTotal}>Total: ₹{(DUMMY_AMOUNT - discount).toFixed(2)}</Text>
            </View>
            <TouchableOpacity style={styles.checkoutBtn} onPress={handleBuyNow}>
              <Text style={styles.checkoutText}>Buy It Now</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 10 },
  cartItem: { flexDirection: 'row', marginBottom: 18, backgroundColor: '#f5f5f5', borderRadius: 10, padding: 10 },
  cartImage: { width: 80, height: 80, borderRadius: 8, marginRight: 12, backgroundColor: '#eee' },
  cartInfo: { flex: 1, justifyContent: 'center' },
  cartName: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  cartPrice: { fontSize: 15, color: '#4a00e0', marginBottom: 8 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  qtyBtn: { backgroundColor: '#4a00e0', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 2 },
  qtyBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  qtyText: { marginHorizontal: 10, fontSize: 16, fontWeight: 'bold' },
  removeBtn: { marginTop: 4 },
  removeBtnText: { color: '#ff6b6b', fontWeight: 'bold' },
  footer: { marginTop: 20 },
  couponRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  couponInput: { flex: 1, backgroundColor: '#f5f5f5', borderRadius: 8, padding: 10, fontSize: 15, borderWidth: 1, borderColor: '#eee', marginRight: 8 },
  applyBtn: { backgroundColor: '#4a00e0', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 10 },
  applyBtnText: { color: '#fff', fontWeight: 'bold' },
  breakdown: { marginBottom: 16 },
  breakdownText: { fontSize: 15, marginBottom: 2 },
  breakdownTotal: { fontSize: 17, fontWeight: 'bold', color: '#4a00e0', marginTop: 6 },
  checkoutBtn: { backgroundColor: '#4a00e0', borderRadius: 8, paddingVertical: 14, alignItems: 'center' },
  checkoutText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  emptyText: { fontSize: 18, color: '#888', marginBottom: 18 },
  ctaBtn: { backgroundColor: '#4a00e0', borderRadius: 8, paddingHorizontal: 24, paddingVertical: 12 },
  ctaText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});