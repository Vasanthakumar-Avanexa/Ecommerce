import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  Platform,
  StatusBar,
} from 'react-native';
import { useSelector } from 'react-redux';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

export default function OrdersScreen({ navigation }) {
  const orders = useSelector(state => state.user.orders || []);

  const renderOrderItem = ({ item }) => (
    <View style={styles.orderItem}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>Order #{item.id}</Text>
        <Text style={styles.orderDate}>
          {new Date(item.date).toLocaleDateString()}
        </Text>
      </View>
      <Text style={styles.total}>Total: ₹{item.totalAmount.toFixed(2)}</Text>
      <Text style={styles.status}>Status: {item.status}</Text>
      <Text style={styles.itemCount}>{item.items.length} item(s)</Text>

      <FlatList
        data={item.items}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, i) => i.toString()}
        renderItem={({ item: product }) => (
          <Image
            source={{ uri: product.imageUrls?.front || product.imageUrl }}
            style={styles.productThumb}
            resizeMode="cover"
          />
        )}
      />
    </View>
  );

  if (!orders.length) {
    return (
      <View style={styles.empty}>
        <MaterialIcons name="receipt-long" size={64} color="#bbb" />
        <Text style={styles.emptyText}>No orders yet</Text>
        <TouchableOpacity
          style={styles.shopBtn}
          onPress={() => navigation.navigate('Main', { screen: 'Home' })}
        >
          <Text style={styles.shopText}>Shop Now</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={orders}
        keyExtractor={item => item.id}
        renderItem={renderOrderItem}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  list: { padding: 16 },
  orderItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  orderId: { fontWeight: 'bold', fontSize: 16 },
  orderDate: { color: '#666', fontSize: 14 },
  total: { fontSize: 16, fontWeight: 'bold', color: '#4a00e0', marginBottom: 4 },
  status: { color: '#2e8b57', fontWeight: 'bold', marginBottom: 8 },
  itemCount: { color: '#666', marginBottom: 8 },
  productThumb: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 8,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  emptyText: { fontSize: 18, color: '#888', marginTop: 16, marginBottom: 20 },
  shopBtn: {
    backgroundColor: '#4a00e0',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  shopText: { color: '#fff', fontWeight: 'bold' },
});