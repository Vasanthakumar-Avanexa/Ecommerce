import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Dimensions,
  Platform,
  StatusBar,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { fetchProducts } from '../api/productApi';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../store/userSlice';

const { width } = Dimensions.get('window');
const ITEM_WIDTH = (width - 32) / 2;

const FONT_FAMILY = Platform.select({
  ios: 'System',
  android: 'Roboto',
});

function SkeletonCard() {
  return (
    <View style={[styles.card, styles.skeletonCard]}>
      <View style={styles.skeletonImage} />
      <View style={styles.skeletonText} />
      <View style={styles.skeletonTextSmall} />
    </View>
  );
}

const ProductListScreen = ({ navigation }) => {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [search, setSearch] = useState('');
  const [searchTimeout, setSearchTimeout] = useState(null);
  const [skeleton, setSkeleton] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  const dispatch = useDispatch();
  const cart = useSelector(state => Array.isArray(state.user.cart) ? state.user.cart : []);

  const statusBarHeight = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0;

  useEffect(() => {
    setPage(1);
    loadProducts(1, search, true);
  }, [search]);

  useEffect(() => {
    if (page === 1) return;
    loadProducts(page, search);
  }, [page]);

  const loadProducts = async (pageNum, searchTerm = '', isSearch = false) => {
    if (isSearch) setSkeleton(true);
    setLoading(true);
    try {
      const result = await fetchProducts(pageNum, searchTerm);
      const newProducts = result?.data?.data || result?.products || [];
      const total = result?.data?.totalRecords || result?.totalCount || 0;
      setTotalCount(total);
      setHasMore(pageNum * 10 < total);
      setProducts(prev => pageNum === 1 ? newProducts : [...prev, ...newProducts]);
    } catch (error) {
      console.log('Fetch error:', error);
    } finally {
      setLoading(false);
      setSkeleton(false);
    }
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      setPage(prev => prev + 1);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    setPage(1);
    await loadProducts(1, search);
    setRefreshing(false);
  };

  const handleSearch = text => {
    setSearch(text);
    if (searchTimeout) clearTimeout(searchTimeout);
    setSearchTimeout(setTimeout(() => {
      setPage(1);
      loadProducts(1, text, true);
    }, 500));
  };

  const handleAddToCart = (item) => {
    dispatch(addToCart({ ...item, quantity: 1 }));
  };

  const openProduct = (item) => {
    navigation.navigate('ProductView', { product: item });
  };

  const renderItem = ({ item }) => {
    const inCart = cart?.find(i => i.productId === item.productId);

    return (
      <TouchableOpacity style={styles.card} onPress={() => openProduct(item)}>
        {item.imageUrls === null || !item.imageUrls?.front ? (
          <View style={[styles.image, styles.noImage]}>
            <MaterialIcons name="image-not-supported" size={48} color="#bbb" />
          </View>
        ) : (
          <Image
            source={{ uri: item.imageUrls?.front || item.imageUrl || 'https://via.placeholder.com/150' }}
            style={styles.image}
            resizeMode="contain"
          />
        )}
        <Text style={styles.name} numberOfLines={2}>
          {item.title || item.name || 'Unnamed Product'}
        </Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>
            ₹{item.price || item.sellingPrice || 'N/A'}
          </Text>
          {item.discountPercent ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>-{item.discountPercent}%</Text>
            </View>
          ) : null}
        </View>
        <TouchableOpacity
          style={[styles.cartBtn, inCart && styles.cartBtnActive]}
          onPress={(e) => {
            e.stopPropagation();
            handleAddToCart(item);
          }}
        >
          <Text style={[styles.cartBtnText, inCart && styles.cartBtnTextActive]}>
            {inCart ? 'In Cart' : 'Add to Cart'}
          </Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const renderSkeleton = () => (
    <FlatList
      data={Array.from({ length: 10 })}
      renderItem={() => <SkeletonCard />}
      keyExtractor={(_, i) => i.toString()}
      numColumns={2}
      columnWrapperStyle={styles.row}
    />
  );

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={[styles.searchBar, { marginTop: statusBarHeight }]}>
        <MaterialIcons name="search" size={20} color="#888" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor="#aaa"
          value={search}
          onChangeText={handleSearch}
        />
      </View>

      {skeleton ? (
        renderSkeleton()
      ) : (
        <>
          {products.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="search-off" size={64} color="#bbb" />
              <Text style={styles.emptyText}>No products found</Text>
            </View>
          ) : (
            <FlatList
              data={products}
              renderItem={renderItem}
              keyExtractor={item => String(item.productId || item.id || item._id || Math.random())}
              numColumns={2}
              columnWrapperStyle={styles.row}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.5}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
              ListFooterComponent={loading ? <ActivityIndicator size="small" color="#4a00e0" style={{ margin: 16 }} /> : null}
            />
          )}
        </>
      )}

      <TouchableOpacity style={styles.cartFab} onPress={() => navigation.navigate('Cart')}>
        <View style={styles.fabBadge}>
          <Text style={styles.fabBadgeText}>{cart?.length || 0}</Text>
        </View>
        <MaterialIcons name="shopping-cart" size={24} color="#fff" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.scanFab}
        onPress={() => navigation.navigate('BarcodeScanner')}
      >
        <MaterialIcons name="qr-code-scanner" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 8 },
  searchBar: { marginBottom: 8, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center' },
  searchIcon: { marginRight: 8 },
  searchInput: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    fontFamily: FONT_FAMILY,
    color: '#222',
    borderWidth: 1,
    borderColor: '#eee',
  },
  row: { justifyContent: 'space-between', marginBottom: 12 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
    width: ITEM_WIDTH,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  image: { width: '100%', height: 120, borderRadius: 8, marginBottom: 8, backgroundColor: '#eee' },
  noImage: { justifyContent: 'center', alignItems: 'center' },
  name: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
    color: '#222',
    fontFamily: FONT_FAMILY,
  },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4a00e0',
    marginRight: 8,
    fontFamily: FONT_FAMILY,
  },
  badge: { backgroundColor: '#ff6b6b', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold', fontFamily: FONT_FAMILY },
  cartBtn: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    marginTop: 6,
  },
  cartBtnActive: { backgroundColor: '#4a00e0' },
  cartBtnText: {
    fontWeight: 'bold',
    color: '#4a00e0',
    fontFamily: FONT_FAMILY,
  },
  cartBtnTextActive: { color: '#fff' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 60 },
  emptyText: { color: '#888', fontSize: 18, marginTop: 16, fontFamily: FONT_FAMILY },

  // FABs
  cartFab: {
    position: 'absolute',
    right: 18,
    bottom: 90,
    backgroundColor: '#4a00e0',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  scanFab: {
    position: 'absolute',
    right: 18,
    bottom: 18,
    backgroundColor: '#ff6b6b',
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
  },
  fabBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#fff',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  fabBadgeText: { color: '#4a00e0', fontWeight: 'bold', fontSize: 12, fontFamily: FONT_FAMILY },
  skeletonCard: { backgroundColor: '#eee', borderColor: '#ddd', borderWidth: 1 },
  skeletonImage: { width: '100%', height: 120, borderRadius: 8, backgroundColor: '#ddd', marginBottom: 8 },
  skeletonText: { width: '80%', height: 18, backgroundColor: '#ddd', borderRadius: 4, marginBottom: 6, alignSelf: 'center' },
  skeletonTextSmall: { width: '40%', height: 14, backgroundColor: '#ddd', borderRadius: 4, alignSelf: 'center' },
});

export default ProductListScreen;