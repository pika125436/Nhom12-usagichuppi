import React, { useState } from 'react';
import {
  Alert,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  TextInput,
} from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { localWatchesData, getWatchMedia } from './data';
import WatchesReviews from '../components/WatchesReviews';

// Đổi thành địa chỉ IP/host backend thật của bạn nếu dùng ảnh từ server
const API_BASE_URL = 'http://192.168.1.10:3000';

// Ánh xạ tên file chuỗi (nếu MongoDB lưu tên file thay vì require)
const localFileMap = {
  'dong-ho-nam1.jpg': require('./dong-ho-nam1.jpg'),
  'dong-ho-nam2.jpg': require('./dong-ho-nam2.jpg'),
  'dong-ho-nam3.jpg': require('./dong-ho-nam3.jpg'),
  'dong-ho-nam4.jpg': require('./dong-ho-nam4.jpg'),
  'dong-ho-nam5.jpg': require('./dong-ho-nam5.jpg'),
  'dong-ho-nam6.jpg': require('./dong-ho-nam6.jpg'),
  'dong-ho-nu1.jpg': require('./dong-ho-nu1.jpg'),
  'dong-ho-nu2.jpg': require('./dong-ho-nu2.jpg'),
  'dong-ho-nu3.jpg': require('./dong-ho-nu3.jpg'),
  'dhc1.jpg': require('./dhc1.jpg'),
  'dhc2.jpg': require('./dhc2.jpg'),
  'dhc3.jpg': require('./dhc3.jpg'),
  'kid1.jpg': require('./kid1.jpg'),
  'kid2.jpg': require('./kid2.jpg'),
  'kid3.jpg': require('./kid3.jpg'),
  'pk1.jpg': require('./pk1.jpg'),
  'pk2.jpg': require('./pk2.jpg'),
  'pk3.jpg': require('./pk3.jpg'),
  'khac1.jpg': require('./khac1.jpg'),
  'khac2.jpg': require('./khac2.jpg'),
  'khac3.jpg': require('./khac3.jpg'),
  'nu4.jpg': require('./nu4.jpg'),
  'nu5.jpg': require('./nu5.jpg'),
  'nu6.jpg': require('./nu6.jpg'),
  'cap4.jpg': require('./cap4.jpg'),
  'cap5.jpg': require('./cap5.jpg'),
  'cap6.jpg': require('./cap6.jpg'),
  'kid4.jpg': require('./kid4.jpg'),
  'kid5.jpg': require('./kid5.jpg'),
  'kid6.jpg': require('./kid6.jpg'),
  'pk4.jpg': require('./pk4.jpg'),
  'pk5.jpg': require('./pk5.jpg'),
  'pk6.jpg': require('./pk6.jpg'),
  'khac4.jpg': require('./khac4.jpg'),
  'khac5.jpg': require('./khac5.jpg'),
  'khac6.jpg': require('./khac6.jpg'),
};

function getProductKey(target) {
  if (!target) return '';
  if (target._id !== undefined && target._id !== null && target._id !== '') {
    return `mongo_${String(target._id)}`;
  }
  if (target.id !== undefined && target.id !== null && target.id !== '') {
    return `local_${String(target.id)}`;
  }
  return `item_${String(target.name || '').trim().toLowerCase()}_${Number(target.price || 0)}`;
}

function resolveImageSource(rawImg) {
  if (!rawImg) return { source: null, isNetwork: false };

  if (typeof rawImg === 'number') {
    return { source: rawImg, isNetwork: false };
  }

  if (typeof rawImg === 'object' && rawImg.uri) {
    return { source: rawImg, isNetwork: true };
  }

  if (typeof rawImg === 'string') {
    const trimmed = rawImg.trim();
    if (!trimmed) return { source: null, isNetwork: false };

    const lower = trimmed.toLowerCase();
    if (lower.startsWith('http://') || lower.startsWith('https://') || lower.startsWith('data:image')) {
      return { source: { uri: trimmed }, isNetwork: true };
    }

    if (trimmed.startsWith('/')) {
      return { source: { uri: `${API_BASE_URL}${trimmed}` }, isNetwork: true };
    }

    if (localFileMap[trimmed]) {
      return { source: localFileMap[trimmed], isNetwork: false };
    }

    return { source: { uri: `${API_BASE_URL}/uploads/${trimmed}` }, isNetwork: true };
  }

  return { source: null, isNetwork: false };
}

function WatchImage({ source, style, placeholderText = 'Chưa có ảnh' }) {
  if (!source) {
    return (
      <View style={[style, styles.placeholderBox]}>
        <Text style={styles.placeholderText}>{placeholderText}</Text>
      </View>
    );
  }
  return <Image source={source} style={style} />;
}

export default function WatchCard({ watch, flower, index = 0, onChanged }) {
  const item = watch || flower || {};
  const media = getWatchMedia(item, index);
  const { user, token } = useAuth();
  const { addToCart, cart = [] } = useCart();

  // Tìm mẫu khớp từ khóa thật sự (không fallback theo index nếu sản phẩm đã có tên riêng)
  const searchText = `${item.name || ''} ${item.category || ''}`.toLowerCase().trim();
  const keywordMatched = searchText
    ? localWatchesData.find((w) =>
        Array.isArray(w.keywords) && w.keywords.some((kw) => searchText.includes(kw.toLowerCase()))
      )
    : null;

  const rawMainCandidate =
    item.imageUrl ||
    item.image ||
    keywordMatched?.image ||
    (!item._id && !item.name ? media?.image : null);

  const { source: mainImage, isNetwork: isNetworkImage } = resolveImageSource(rawMainCandidate);

  const displayName = item.name || keywordMatched?.name || media?.name || 'SẢN PHẨM';
  const displayPrice = item.price ?? keywordMatched?.price ?? media?.price ?? 0;
  const displayCategory =
    item.category || item.type || item.loai || keywordMatched?.category || 'Khác';
  const displayStock = item.stock ?? keywordMatched?.stock ?? 0;
  const displayNote = item.note || keywordMatched?.note || '';
  const displayDescription = item.description || keywordMatched?.description || '';

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(mainImage);
  const [qtyText, setQtyText] = useState('1');

  const formatPrice = (price) => Number(price || 0).toLocaleString('vi-VN');

  const galleryImages = React.useMemo(() => {
    const list = [];
    if (mainImage) list.push(mainImage);

    const rawGallery =
      Array.isArray(item.gallery) && item.gallery.length > 0
        ? item.gallery
        : keywordMatched?.gallery || [];

    if (Array.isArray(rawGallery)) {
      rawGallery.forEach((img) => {
        const { source: resolved } = resolveImageSource(img);
        if (!resolved) return;
        const exists = list.some(
          (existing) =>
            existing === resolved ||
            (existing?.uri && resolved?.uri && existing.uri === resolved.uri)
        );
        if (!exists) list.push(resolved);
      });
    }

    return list;
  }, [mainImage, item.gallery, keywordMatched]);

  const handleOpenModal = () => {
    setSelectedImage(mainImage);
    setQtyText('1');
    setModalVisible(true);
  };

  const getValidQty = () => {
    const maxStock = Number(displayStock ?? 999);
    const parsed = parseInt(qtyText.replace(/[^0-9]/g, ''), 10);
    if (!parsed || parsed < 1) return 1;
    if (parsed > maxStock) {
      Alert.alert('Vượt tồn kho', `Chỉ còn tối đa ${maxStock} sản phẩm.`);
      return maxStock;
    }
    return parsed;
  };

  const changeModalQty = (delta) => {
    const maxStock = Number(displayStock ?? 999);
    const current = parseInt(qtyText.replace(/[^0-9]/g, ''), 10) || 1;
    const next = current + delta;
    if (next < 1) {
      setQtyText('1');
      return;
    }
    if (next > maxStock) {
      Alert.alert('Hết hàng', `Tồn kho tối đa là ${maxStock}`);
      setQtyText(String(maxStock));
      return;
    }
    setQtyText(String(next));
  };

  const handleAddToCart = () => {
    const qty = getValidQty();
    const maxStock = Number(displayStock ?? 999);

    const payload = {
      ...item,
      name: displayName,
      price: displayPrice,
      category: displayCategory,
      stock: displayStock,
      cartImage: selectedImage || mainImage,
    };

    const targetKey = getProductKey(payload);
    const existing = cart.find((cartItem) => getProductKey(cartItem) === targetKey);
    const currentInCart = Number(existing?.quantity) || 0;
    const nextTotalInCart = currentInCart + qty;

    if (nextTotalInCart > maxStock) {
      Alert.alert(
        'Thông báo',
        `Hiện có ${currentInCart} sản phẩm này trong giỏ, chỉ còn tối đa ${maxStock} sản phẩm trong kho!`
      );
      return;
    }

    addToCart(payload, qty);
    setModalVisible(false);

    Alert.alert(
      'Đã thêm vào giỏ',
      `Đã thêm ${qty} "${displayName}". Hiện có ${nextTotalInCart} sản phẩm này trong giỏ hàng.`,
      [
        { text: 'Tiếp tục xem', style: 'cancel' },
        { text: 'Xem giỏ hàng', onPress: () => router.push('/cart') },
      ]
    );
  };

  const deleteWatch = () => {
    if (!user || !token) {
      router.push('/auth');
      return;
    }

    Alert.alert('Xóa đồng hồ', `Bạn có chắc muốn xóa "${displayName}"?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(`${API_BASE_URL}/api/watches/${item._id}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${token}` },
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Không thể xóa đồng hồ');
            setModalVisible(false);
            onChanged?.();
          } catch (error) {
            Alert.alert('Không thể xóa', error.message);
          }
        },
      },
    ]);
  };

  const buyWatch = () => {
    if (!user) {
      setModalVisible(false);
      router.push('/auth');
      return;
    }

    const qty = getValidQty();
    addToCart(
      {
        ...item,
        name: displayName,
        price: displayPrice,
        category: displayCategory,
        stock: displayStock,
        cartImage: selectedImage || mainImage,
      },
      qty
    );
    setModalVisible(false);
    router.push('/cart');
  };

  return (
    <>
      <TouchableOpacity style={styles.card} onPress={handleOpenModal}>
        <WatchImage source={mainImage} style={styles.image} />
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {displayName.toUpperCase()}
          </Text>
          <Text style={styles.price}>{formatPrice(displayPrice)}đ</Text>
          <Text style={styles.note} numberOfLines={2}>
            Loại: {displayCategory} | Tồn kho: {displayStock}
          </Text>
        </View>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <WatchImage
                source={selectedImage}
                style={styles.detailImage}
                placeholderText="Chưa có ảnh chi tiết"
              />

              {!isNetworkImage && galleryImages.length > 1 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>🖼️ Bộ sưu tập ảnh</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {galleryImages.map((img, idx) => (
                      <TouchableOpacity key={idx} onPress={() => setSelectedImage(img)}>
                        <Image
                          source={img}
                          style={[
                            styles.galleryImage,
                            selectedImage === img && styles.activeGalleryImage,
                          ]}
                        />
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

              <Text style={styles.detailName}>{displayName.toUpperCase()}</Text>
              <Text style={styles.detailPrice}>{formatPrice(displayPrice)}đ</Text>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>📌 Thông tin kho hàng</Text>
                <Text style={styles.detailText}>
                  Phân loại: {displayCategory} | Tồn kho: {displayStock}
                </Text>
              </View>

              {(displayNote || displayDescription) && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>📝 Mô tả chi tiết</Text>
                  {displayNote ? <Text style={styles.detailText}>{displayNote}</Text> : null}
                  {displayDescription ? (
                    <Text style={[styles.detailText, displayNote ? { marginTop: 4 } : null]}>
                      {displayDescription}
                    </Text>
                  ) : null}
                </View>
              )}

              {user?.role !== 'admin' && (
                <View style={styles.qtySection}>
                  <Text style={styles.sectionTitle}>🔢 Số lượng</Text>
                  <View style={styles.qtyRow}>
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => changeModalQty(-1)}>
                      <Text style={styles.qtyBtnText}>-</Text>
                    </TouchableOpacity>
                    <TextInput
                      style={styles.qtyInput}
                      keyboardType="number-pad"
                      value={qtyText}
                      onChangeText={(text) => setQtyText(text.replace(/[^0-9]/g, ''))}
                      onBlur={() => setQtyText(String(getValidQty()))}
                      maxLength={4}
                      selectTextOnFocus
                    />
                    <TouchableOpacity style={styles.qtyBtn} onPress={() => changeModalQty(1)}>
                      <Text style={styles.qtyBtnText}>+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              <WatchesReviews flowerId={item._id || item.id} flowerName={displayName} />
            </ScrollView>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.btn, styles.btnCancel]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.btnTextCancel}>Đóng</Text>
              </TouchableOpacity>

              {user?.role === 'admin' && (
                <>
                  <TouchableOpacity
                    style={[styles.btn, styles.btnEdit]}
                    onPress={() => {
                      setModalVisible(false);
                      router.push({ pathname: '/add-watches', params: { id: item._id || item.id } });
                    }}
                  >
                    <Text style={styles.btnText}>✏️ Sửa</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.btn, styles.btnDelete]} onPress={deleteWatch}>
                    <Text style={styles.btnText}>🗑️ Xóa</Text>
                  </TouchableOpacity>
                </>
              )}

              {user?.role !== 'admin' && (
                <>
                  <TouchableOpacity style={[styles.btn, styles.btnCart]} onPress={handleAddToCart}>
                    <Text style={styles.btnText}>+ Giỏ</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.btn, styles.btnBuy]} onPress={buyWatch}>
                    <Text style={styles.btnText}>🛒 Mua ngay</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: { width: '100%', height: 120, borderRadius: 8, resizeMode: 'cover' },
  placeholderBox: {
    backgroundColor: '#f1f3f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderStyle: 'dashed',
  },
  placeholderText: { fontSize: 11, color: '#868e96' },
  info: { marginTop: 8 },
  name: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  price: { fontSize: 14, fontWeight: '700', color: '#d32f2f', marginBottom: 4 },
  note: { fontSize: 12, color: '#666' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    maxHeight: '85%',
  },
  detailImage: {
    width: '100%',
    height: 240,
    borderRadius: 12,
    marginBottom: 12,
    resizeMode: 'cover',
  },
  detailName: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  detailPrice: { fontSize: 18, fontWeight: 'bold', color: '#d32f2f', marginBottom: 12 },
  section: { marginBottom: 12 },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#444', marginBottom: 6 },
  detailText: { fontSize: 14, color: '#555', lineHeight: 20 },
  galleryImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  activeGalleryImage: { borderWidth: 2, borderColor: '#d32f2f' },
  qtySection: { marginBottom: 12 },
  qtyRow: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: {
    width: 34,
    height: 34,
    borderRadius: 6,
    backgroundColor: '#f1f3f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  qtyBtnText: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  qtyInput: {
    width: 54,
    height: 34,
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
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    marginTop: 8,
  },
  btn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center', marginHorizontal: 3 },
  btnCancel: { backgroundColor: '#f5f5f5' },
  btnCart: { backgroundColor: '#ffa726' },
  btnBuy: { backgroundColor: '#d32f2f' },
  btnEdit: { backgroundColor: '#1976d2' },
  btnDelete: { backgroundColor: '#b71c1c' },
  btnTextCancel: { color: '#666', fontWeight: 'bold' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
});