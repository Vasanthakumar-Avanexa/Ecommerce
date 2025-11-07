import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  Platform,
  StatusBar,
  Share,
  Alert,
  Modal,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, updateCartQuantity } from '../store/userSlice';

const { width } = Dimensions.get('window');

export default function ProductViewScreen({ route, navigation }) {
  const { product } = route.params || {};
  const dispatch = useDispatch();
  const cart = useSelector(state => (Array.isArray(state.user.cart) ? state.user.cart : []));

  const cartItem = cart.find(
    i => i.productId === product.productId || i.id === product.id || i._id === product._id
  );

  const [quantity, setQuantity] = useState(cartItem?.quantity || 1);
  const [zoomVisible, setZoomVisible] = useState(false);
  const [zoomImage, setZoomImage] = useState(null);

  const images = [
    product?.imageUrls?.front,
    product?.imageUrls?.back,
    product?.imageUrls?.side,
    product?.imageUrl,
  ].filter(Boolean);

  const isInCart = !!cartItem;

  const openZoom = url => {
    setZoomImage(url);
    setZoomVisible(true);
  };

  const handleCartAction = useCallback(() => {
    const payload = { ...product, quantity };
    if (isInCart) {
      dispatch(updateCartQuantity({
        productId: cartItem.productId || cartItem.id || cartItem._id,
        quantity,
      }));
    } else {
      dispatch(addToCart(payload));
    }
    Alert.alert('Success', is1InCart ? 'Cart updated!' : 'Added to cart!');
  }, [dispatch, product, quantity, isInCart, cartItem]);

  const handleShare = async () => {
    const title = product?.title || product?.name || 'Product';
    const cleanTitle = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const shareUrl = `https://ecommerce.com/${cleanTitle}`;

    try {
      await Share.share({
        message: `${title}\n₹${(product?.price || product?.sellingPrice || 0).toFixed(2)}\n${shareUrl}`,
        url: shareUrl,
      });
    } catch (_) {}
  };

  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.carouselWrapper}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={styles.carousel}
          >
            {images.length > 0 ? (
              images.map((img, idx) => (
                <TouchableOpacity key={idx} activeOpacity={0.9} onPress={() => openZoom(img)}>
                  <Image source={{ uri: img }} style={styles.carouselImage} resizeMode="contain" />
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.noImage}>
                <MaterialIcons name="image-not-supported" size={80} color="#bbb" />
              </View>
            )}
          </ScrollView>

          <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
            <MaterialIcons name="share" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <Modal visible={zoomVisible} transparent onRequestClose={() => setZoomVisible(false)}>
          <View style={styles.modalBackground}>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setZoomVisible(false)}>
              <MaterialIcons name="close" size={30} color="#fff" />
            </TouchableOpacity>
            {zoomImage && (
              <Image source={{ uri: zoomImage }} style={styles.fullImage} resizeMode="contain" />
            )}
          </View>
        </Modal>

        <View style={styles.infoSection}>
          <Text style={styles.name}>{product?.title || product?.name}</Text>
          <Text style={styles.price}>
            ₹{(product?.price || product?.sellingPrice || 0).toFixed(2)}
          </Text>

          {product?.description && <Text style={styles.desc}>{product.description}</Text>}

          {product?.specifications && (
            <View style={styles.specsBox}>
              <Text style={styles.specsTitle}>Specifications</Text>
              <Text style={styles.specsText}>{product.specifications}</Text>
            </View>
          )}

          <View style={styles.qtyRow}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setQuantity(q => Math.max(1, q - 1))}
            >
              <Text style={styles.qtyBtnText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.qtyText}>{quantity}</Text>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setQuantity(q => q + 1)}
            >
              <Text style={styles.qtyBtnText}>+</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.cartBtn, isInCart && styles.cartBtnActive]}
            onPress={
              isInCart
                ? () => navigation.navigate('Main', { screen: 'Cart' })
                : handleCartAction
            }
          >
            <Text style={styles.cartBtnText}>
              {isInCart ? 'Go to Cart' : 'Add to Cart'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0,
  },
  carouselWrapper: { position: 'relative' },
  carousel: { height: 300 },
  carouselImage: { width, height: 300, backgroundColor: '#eee' },
  noImage: {
    width,
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
  },
  shareBtn: {
    position: 'absolute',
    top: 12,
    right: 16, // Moved inside from -8
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 30,
    padding: 8,
    elevation: 4,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 1,
  },
  fullImage: { width: '100%', height: '80%' },
  infoSection: { padding: 18 },
  name: { fontSize: 22, fontWeight: 'bold', marginBottom: 6 },
  price: { fontSize: 20, color: '#4a00e0', fontWeight: 'bold', marginBottom: 12 },
  desc: { fontSize: 15, color: '#444', marginBottom: 12 },
  specsBox: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
  },
  specsTitle: { fontWeight: 'bold', marginBottom: 4 },
  specsText: { color: '#333' },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  qtyBtn: {
    backgroundColor: '#4a00e0',
    borderRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  qtyBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 20 },
  qtyText: { marginHorizontal: 16, fontSize: 18, fontWeight: 'bold' },
  cartBtn: {
    backgroundColor: '#4a00e0',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cartBtnActive: { backgroundColor: '#2e8b57' },
  cartBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});