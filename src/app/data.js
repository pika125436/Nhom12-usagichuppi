import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
} from 'react-native';

// Danh sách sản phẩm mẫu có sẵn name (tự chèn require('...') vào image và gallery)
// Danh sách sản phẩm mẫu có sẵn name (tự chèn require('...') vào image và gallery)
export const localWatchesData = [
  {
    id: 1,
    name: 'Đồng hồ nam dây kim loại chính hãng Casio MTP-V001D-7BUDF',
    price: 851000,
    category: 'Đồng Hồ Nam',
    stock: 15,
    keywords: ['casio', 'mtp-v001d', 'kim loại', 'dây kim loại', 'nam', 'chính hãng', 'men'],
    note: 'Mặt số rõ nét, đeo thoải mái',
    image: require('./dong-ho-nam1.jpg'),
    description:
      'Đồng hồ nam thiết kế năng động, dễ quan sát giờ trong nhiều điều kiện ánh sáng và phù hợp sử dụng hằng ngày.',
    gallery: [require('./dong-ho-nam2.jpg'), require('./dong-ho-nam3.jpg')],
  },
  {
    id: 2,
    name: 'Đồng hồ nam dây da Casio chính hãng Anh Khuê MTP-V001L-1BUDF',
    price: 747960,
    category: 'Đồng Hồ Nam',
    stock: 15,
    keywords: ['casio', 'anh khuê', 'mtp-v001l', 'dây da', 'nam', 'chính hãng', 'men'],
    note: 'Mặt số rõ nét, đeo thoải mái',
    image: require('./dong-ho-nam4.jpg'),
    description:
      'Đồng hồ nam thiết kế năng động, dễ quan sát giờ trong nhiều điều kiện ánh sáng và phù hợp sử dụng hằng ngày.',
    gallery: [require('./dong-ho-nam5.jpg'), require('./dong-ho-nam6.jpg')],
  },
  {
    id: 3,
    name: 'Đồng Hồ Vuông Đeo Tay Thể Thao Chống Thấm Nước Màu Macaron Phong Cách Hàn Quốc Cho Nam Và Nữ',
    price: 26000,
    category: 'Đồng Hồ Nữ',
    stock: 12,
    keywords: ['vuông', 'macaron', 'hàn quốc', 'thể thao', 'chống thấm nước', 'nữ', 'women'],
    note: 'Kiểu dáng gọn đẹp, dễ phối đồ',
    image: require('./dong-ho-nu1.jpg'),
    description:
      'Đồng hồ nữ kiểu dáng tinh tế, nhẹ nhàng, dễ phối với trang phục đi học, đi làm hoặc làm quà tặng.',
    gallery: [require('./dong-ho-nu2.jpg'), require('./dong-ho-nu3.jpg')],
  },
  {
    id: 4,
    name: '【CRD】Đồng hồ nam dây đeo lưới thạch anh quy mô đầy màu sắc Đồng hồ đeo tay thông thường dành cho doanh nhân Đồng hồ đeo tay thời trang Analog',
    price: 350000,
    category: 'Bộ Đồng Hồ & Đồng Hồ Cặp',
    stock: 8,
    keywords: ['crd', 'dây lưới', 'thạch anh', 'analog', 'doanh nhân', 'cặp', 'đôi', 'couple', 'bộ'],
    note: 'Set 2 chiếc đồng bộ kiểu dáng',
    image: require('./dhc1.jpg'),
    description:
      'Bộ đồng hồ cặp thiết kế hài hòa về phong cách, thích hợp làm quà kỷ niệm hoặc quà tặng đặc biệt.',
    gallery: [require('./dhc2.jpg'), require('./dhc3.jpg')],
  },
  {
    id: 5,
    name: '(4G/Video Call) Đồng Hồ Thông Minh Trẻ Em MT-TECH Y36 Bản 2024 Nghe Gọi, Định Vị. Lắp Sim Nghe Gọi, Chụp Ảnh',
    price: 615000,
    category: 'Đồng Hồ Trẻ Em',
    stock: 20,
    keywords: ['trẻ em', 'bé', 'kid', 'thông minh', 'smartwatch', 'mt-tech', 'y36', '4g', 'video call', 'định vị', 'lắp sim'],
    note: 'Gọn nhẹ, tiện lợi khi sử dụng',
    image: require('./kid1.jpg'),
    description:
      'Mẫu đồng hồ thông minh trẻ em hỗ trợ nghe gọi, định vị, lắp sim và chụp ảnh tiện dụng.',
    gallery: [require('./kid2.jpg'), require('./kid3.jpg')],
  },
  {
    id: 6,
    name: 'Dây Da Đồng Hồ Size 18mm 20mm 22mm Da Bò thật [Tặng Hộp Gỗ + Phụ Kiện]',
    price: 140000,
    category: 'Phụ Kiện Đồng Hồ',
    stock: 20,
    keywords: ['dây da', 'da bò', '18mm', '20mm', '22mm', 'hộp gỗ', 'phụ kiện', 'thay dây'],
    note: 'Gọn nhẹ, tiện lợi khi sử dụng',
    image: require('./pk1.jpg'),
    description:
      'Dây da bò thật thay thế cho đồng hồ nhiều kích cỡ kèm hộp gỗ và dụng cụ hỗ trợ.',
    gallery: [require('./pk2.jpg'), require('./pk3.jpg')],
  },
  {
    id: 7,
    name: 'Quà Tặng Handmade Bướm Bỏ Túi Đồng Hồ Trường Di Động Bướm Bỏ Túi Đồng Hồ Mùa Học Quà Tặng Mới Gu Mei',
    price: 256655,
    category: 'Khác',
    stock: 20,
    keywords: ['bỏ túi', 'quả quýt', 'handmade', 'bướm', 'quà tặng', 'gu mei', 'khác'],
    note: 'Gọn nhẹ, tiện lợi khi sử dụng',
    image: require('./khac1.jpg'),
    description:
      'Đồng hồ bỏ túi thiết kế họa tiết bướm độc đáo, thích hợp làm quà tặng lưu niệm.',
    gallery: [require('./khac2.jpg'), require('./khac3.jpg')],
  },
  {
    id: 8,
    name: 'Đồng hồ mặt số nhỏ tối giản Dây da thật Thi học Quà tặng trắng Đen Hồng dành cho nữ',
    price: 64559,
    category: 'Đồng Hồ Nữ',
    stock: 15,
    keywords: ['nữ', 'mặt nhỏ', 'tối giản', 'dây da', 'trắng', 'đen', 'hồng', 'women', 'lady'],
    note: 'Mặt số rõ nét, đeo thoải mái',
    image: require('./nu4.jpg'),
    description:
      'Đồng hồ nữ mặt nhỏ phong cách tối giản, dây da mềm nhẹ, dễ phối trang phục đi học và đi làm.',
    gallery: [require('./nu5.jpg'), require('./nu6.jpg')],
  },
  {
    id: 9,
    name: 'Đồng hồ thể thao LED thời trang Đồng hồ kỹ thuật số vuông Cặp đôi sinh viên Đồng hồ silicon Dây đeo WH0360-80',
    price: 57200,
    category: 'Bộ Đồng Hồ & Đồng Hồ Cặp',
    stock: 15,
    keywords: ['cặp', 'đôi', 'cặp đôi', 'sinh viên', 'led', 'kỹ thuật số', 'silicon', 'wh0360', 'thể thao'],
    note: 'Mặt số rõ nét, đeo thoải mái',
    image: require('./cap4.jpg'),
    description:
      'Đồng hồ điện tử LED mặt vuông dây silicon trẻ trung, phù hợp cho học sinh, sinh viên và các cặp đôi.',
    gallery: [require('./cap5.jpg'), require('./cap6.jpg')],
  },
  {
    id: 10,
    name: 'Đồng hồ điện tử thể thao NTR-D22 dành cho trẻ em Đồng hồ đeo tay kỹ thuật số nam và nữ',
    price: 81400,
    category: 'Đồng Hồ Trẻ Em',
    stock: 15,
    keywords: ['trẻ em', 'bé', 'kid', 'điện tử', 'thể thao', 'ntr-d22', 'kỹ thuật số'],
    note: 'Mặt số rõ nét, đeo thoải mái',
    image: require('./kid4.jpg'),
    description:
      'Đồng hồ điện tử thể thao bền nhẹ, dễ xem giờ, phù hợp cho trẻ em năng động.',
    gallery: [require('./kid5.jpg'), require('./kid6.jpg')],
  },
  {
    id: 11,
    name: 'Dây Đeo Silicon Thay Thế Cho Đồng Hồ Thông Minh Xiaomi Mi Band 5 Miband 5 6',
    price: 34100,
    category: 'Phụ Kiện Đồng Hồ',
    stock: 15,
    keywords: ['dây đeo', 'silicon', 'xiaomi', 'mi band 5', 'mi band 6', 'miband', 'phụ kiện', 'thay thế'],
    note: 'Mặt số rõ nét, đeo thoải mái',
    image: require('./pk4.jpg'),
    description:
      'Dây đeo silicon thay thế ôm tay, thoáng khí, tương thích với Xiaomi Mi Band 5 và Mi Band 6.',
    gallery: [require('./pk5.jpg'), require('./pk6.jpg')],
  },
  {
    id: 12,
    name: 'Vỏ đồng hồ e-ink 2 màn hình in 3D cao cấp (không kèm pin, mạch)',
    price: 45000,
    category: 'Khác',
    stock: 15,
    keywords: ['vỏ đồng hồ', 'e-ink', '2 màn hình', 'in 3d', 'linh kiện', 'khác'],
    note: 'Mặt số rõ nét, đeo thoải mái',
    image: require('./khac4.jpg'),
    description:
      'Vỏ đồng hồ e-ink 2 màn hình chế tác in 3D sắc nét dành cho người thích lắp ráp và tùy biến.',
    gallery: [require('./khac5.jpg'), require('./khac6.jpg')],
  },
];

export const getWatchMedia = (watch = {}, index = 0) => {
  const text = `${watch.name || ''} ${watch.category || ''}`.toLowerCase().trim();

  if (text) {
    const matched = localWatchesData.find((item) =>
      item.keywords.some((kw) => text.includes(kw.toLowerCase()))
    );
    if (matched) return matched;
  }

  return localWatchesData[index % localWatchesData.length];
};

export default function WatchCard({ item = {}, index = 0 }) {
  const media = getWatchMedia(item, index);
  const [modalVisible, setModalVisible] = useState(false);

  // Ưu tiên dữ liệu thật từ API/MongoDB, nếu không có thì lấy từ sản phẩm mẫu
  const displayName = item.name || media.name;
  const displayPrice = item.price ?? media.price;
  const displayCategory = item.category || media.category;
  const displayStock = item.stock ?? media.stock;
  const displayNote = item.note || media.note;
  const displayDescription = item.description || media.description;
  const displayImage = item.image || media.image;

  const formatPrice = (price) => Number(price || 0).toLocaleString('vi-VN');

  return (
    <>
      <TouchableOpacity style={styles.card} onPress={() => setModalVisible(true)}>
        {displayImage ? (
          <Image source={displayImage} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.placeholder]}>
            <Text style={styles.placeholderText}>Chưa có ảnh</Text>
          </View>
        )}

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
              {displayImage && <Image source={displayImage} style={styles.detailImage} />}
              <Text style={styles.detailName}>{displayName.toUpperCase()}</Text>
              <Text style={styles.detailPrice}>{formatPrice(displayPrice)}đ</Text>
              <Text style={styles.detailText}>
                {displayNote} (Tồn kho: {displayStock})
              </Text>
              <Text style={[styles.detailText, { marginTop: 8 }]}>
                {displayDescription}
              </Text>
            </ScrollView>

            <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}>
              <Text style={styles.closeText}>Đóng</Text>
            </TouchableOpacity>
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
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  placeholder: {
    backgroundColor: '#f1f3f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 12,
    color: '#868e96',
  },
  info: { marginTop: 8 },
  name: { fontSize: 14, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  price: { fontSize: 14, fontWeight: '700', color: '#d32f2f', marginBottom: 4 },
  note: { fontSize: 12, color: '#666' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    maxHeight: '80%',
  },
  detailImage: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    marginBottom: 12,
    resizeMode: 'cover',
  },
  detailName: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  detailPrice: { fontSize: 16, fontWeight: '700', color: '#d32f2f', marginBottom: 10 },
  detailText: { fontSize: 14, color: '#555', lineHeight: 20 },
  closeBtn: {
    marginTop: 12,
    backgroundColor: '#f1f3f5',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeText: { fontWeight: '700', color: '#333' },
});