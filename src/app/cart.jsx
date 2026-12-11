import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useCart } from '@/contexts/CartContext';

export default function CartScreen() {
  const {
    cart,
    updateQuantity,
    setExactQuantity,
    normalizeQuantity,
    removeFromCart,
    clearCart,
    totalAmount,
  } = useCart();

  const handleCheckout = () => {
    if (cart.length === 0) return;
    Alert.alert(
      'Xác nhận đặt hàng',
      `Tổng thanh toán: ${totalAmount.toLocaleString('vi-VN')}đ`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Đặt hàng',
          onPress: () => {
            clearCart();
            Alert.alert('Thành công', 'Đơn hàng của bạn đã được ghi nhận!');
            router.back();
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => {
    const itemKey = item._id || item.id;
    const imgSource =
      item.cartImage ||
      (item.imageUrl && item.imageUrl.startsWith('http')
        ? { uri: item.imageUrl }
        : item.image && typeof item.image === 'string' && item.image.startsWith('http')
        ? { uri: item.image }
        : item.image && typeof item.image !== 'string'
        ? item.image
        : { uri: 'https://via.placeholder.com/80' });

    return (
      <View style={styles.card}>
        <Image source={imgSource} style={styles.image} />

        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.price}>
            {(item.price || 0).toLocaleString('vi-VN')}đ
          </Text>

          {/* Cụm Tăng / Nhập số lượng / Giảm */}
          <View style={styles.qtyRow}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => updateQuantity(itemKey, -1)}
            >
              <Text style={styles.qtyBtnText}>-</Text>
            </TouchableOpacity>

            <TextInput
              style={styles.qtyInput}
              keyboardType="number-pad"
              value={String(item.quantity ?? 1)}
              onChangeText={(text) => setExactQuantity(itemKey, text)}
              onBlur={() => normalizeQuantity(itemKey)}
              maxLength={4}
              selectTextOnFocus
            />

            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => updateQuantity(itemKey, 1)}
            >
              <Text style={styles.qtyBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => removeFromCart(itemKey)}
        >
          <Text style={styles.deleteText}>Xóa</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>GIỎ HÀNG</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Danh sách sản phẩm */}
      <FlatList
        data={cart}
        keyExtractor={(item, index) => String(item._id || item.id || index)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Giỏ hàng đang trống</Text>
        }
      />

      {/* Thanh tổng tiền */}
      {cart.length > 0 && (
        <View style={styles.footer}>
          <View>
            <Text style={styles.totalLabel}>Tổng cộng:</Text>
            <Text style={styles.totalPrice}>
              {totalAmount.toLocaleString('vi-VN')}đ
            </Text>
          </View>

          <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout}>
            <Text style={styles.checkoutText}>Đặt hàng</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backText: {
    fontSize: 16,
    color: '#d63384',
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#d63384',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 60,
    fontSize: 16,
    color: '#888',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: 8,
    backgroundColor: '#eee',
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
  },
  price: {
    fontSize: 15,
    fontWeight: '600',
    color: '#d63384',
    marginVertical: 4,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#f1f3f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  qtyBtnText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  qtyInput: {
    width: 48,
    height: 32,
    marginHorizontal: 8,
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 6,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    color: '#222',
    paddingVertical: 0,
    backgroundColor: '#fff',
  },
  deleteBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  deleteText: {
    color: '#dc3545',
    fontSize: 14,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalLabel: {
    fontSize: 14,
    color: '#666',
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#d63384',
  },
  checkoutBtn: {
    backgroundColor: '#d63384',
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 10,
  },
  checkoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});