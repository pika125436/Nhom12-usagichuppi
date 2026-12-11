import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Text,
  ScrollView,
  View,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, router } from 'expo-router';
import WatchCard from '../WatchCard.jsx';
import { localWatchesData } from '../data';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';

const CATEGORIES = [
  'Tất Cả',
  'Đồng Hồ Nam',
  'Đồng Hồ Nữ',
  'Bộ Đồng Hồ & Đồng Hồ Cặp',
  'Đồng Hồ Trẻ Em',
  'Phụ Kiện Đồng Hồ',
  'Khác',
];

const ITEMS_PER_PAGE = 6; // Số sản phẩm mỗi trang (có thể đổi 4, 6, 8...)

function normalizeText(str = '') {
  return str
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export default function Home() {
  const { user, loading } = useAuth();
  const { totalItems = 0 } = useCart();

  const [watches, setWatches] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  // State cho tìm kiếm, phân loại & phân trang
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tất Cả');
  const [currentPage, setCurrentPage] = useState(1);

  const fetchWatches = () => {
    fetch('http://192.168.1.10:3000/api/watches')
      .then((response) => response.json())
      .then((json) => {
        setWatches(Array.isArray(json) ? json : []);
        setRefreshing(false);
      })
      .catch((error) => {
        console.error('Lỗi lấy dữ liệu:', error);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    if (!loading) fetchWatches();
  }, [loading]);

  // Khi đổi danh mục hoặc từ khóa tìm kiếm thì quay về trang 1
  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, selectedCategory]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchWatches();
  }, []);

  // Gộp chung dữ liệu thật từ API và dữ liệu mẫu thành 1 danh sách mặt hàng duy nhất
  const combinedWatches = useMemo(() => {
    const realList = Array.isArray(watches) ? watches : [];
    const sampleList = Array.isArray(localWatchesData) ? localWatchesData : [];

    const existingNames = new Set(
      realList.map((w) => normalizeText(w.name || ''))
    );

    const uniqueSamples = sampleList.filter(
      (s) => !existingNames.has(normalizeText(s.name || ''))
    );

    return [...realList, ...uniqueSamples];
  }, [watches]);

  // Lọc mặt hàng theo từ khóa và danh mục trên danh sách chung
  const filteredWatches = useMemo(() => {
    const query = normalizeText(searchText);

    return combinedWatches.filter((item) => {
      const itemCategory = item.category || item.type || item.loai || 'Khác';
      const matchCategory =
        selectedCategory === 'Tất Cả' || itemCategory === selectedCategory;

      const kwText = Array.isArray(item.keywords) ? item.keywords.join(' ') : '';
      const searchable = normalizeText(
        `${item.name || ''} ${itemCategory} ${item.note || ''} ${kwText}`
      );
      const matchSearch = !query || searchable.includes(query);

      return matchCategory && matchSearch;
    });
  }, [combinedWatches, searchText, selectedCategory]);

  // Tính toán phân trang
  const totalPages = Math.max(1, Math.ceil(filteredWatches.length / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedWatches = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
    return filteredWatches.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredWatches, safeCurrentPage]);

  const pageNumbers = useMemo(() => {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }, [totalPages]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#d63384']}
          />
        }
      >
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>SHOP ĐỒNG HỒ</Text>

          <View style={styles.headerRight}>
            {/* Icon Giỏ Hàng + Badge số lượng */}
            <TouchableOpacity
              style={styles.cartButton}
              onPress={() => router.push('/cart')}
              activeOpacity={0.75}
            >
              <Text style={styles.cartIcon}>🛒</Text>
              {totalItems > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>
                    {totalItems > 99 ? '99+' : totalItems}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Nút Đăng Nhập/Tài Khoản */}
            <TouchableOpacity
              style={styles.authButton}
              onPress={() => router.push(user ? '/(tabs)/account' : '/auth')}
            >
              <Text style={styles.authButtonText} numberOfLines={1}>
                {user ? `👤 ${user.name}` : 'Đăng nhập'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* PHẦN TÌM KIẾM & PHÂN LOẠI */}
        <View style={styles.filterSection}>
          <View style={styles.searchBox}>
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm kiếm mặt hàng..."
              placeholderTextColor="#888"
              value={searchText}
              onChangeText={setSearchText}
            />
            {searchText.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchText('')}
                style={styles.clearBtn}
              >
                <Text style={styles.clearBtnText}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryChip,
                    isActive && styles.categoryChipActive,
                  ]}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      isActive && styles.categoryTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* DANH SÁCH SẢN PHẨM THEO TRANG */}
        <View style={styles.gridContainer}>
          {paginatedWatches.length > 0 ? (
            paginatedWatches.map((item, index) => {
              const realIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE + index;
              return (
                <WatchCard
                  key={`${item._id || item.id || 'item'}-${realIndex}`}
                  watch={item}
                  index={realIndex}
                  onChanged={fetchWatches}
                />
              );
            })
          ) : (
            <Text style={styles.emptyText}>
              Không tìm thấy mặt hàng nào phù hợp.
            </Text>
          )}
        </View>

        {/* THANH PHÂN TRANG */}
        {filteredWatches.length > 0 && totalPages > 1 && (
          <View style={styles.paginationContainer}>
            <TouchableOpacity
              style={[
                styles.pageNavBtn,
                safeCurrentPage === 1 && styles.pageBtnDisabled,
              ]}
              disabled={safeCurrentPage === 1}
              onPress={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            >
              <Text
                style={[
                  styles.pageNavText,
                  safeCurrentPage === 1 && styles.pageTextDisabled,
                ]}
              >
                ‹ Trước
              </Text>
            </TouchableOpacity>

            <View style={styles.pageNumbersRow}>
              {pageNumbers.map((page) => {
                const active = page === safeCurrentPage;
                return (
                  <TouchableOpacity
                    key={page}
                    style={[styles.pageNumBtn, active && styles.pageNumBtnActive]}
                    onPress={() => setCurrentPage(page)}
                  >
                    <Text
                      style={[
                        styles.pageNumText,
                        active && styles.pageNumTextActive,
                      ]}
                    >
                      {page}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={[
                styles.pageNavBtn,
                safeCurrentPage === totalPages && styles.pageBtnDisabled,
              ]}
              disabled={safeCurrentPage === totalPages}
              onPress={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
            >
              <Text
                style={[
                  styles.pageNavText,
                  safeCurrentPage === totalPages && styles.pageTextDisabled,
                ]}
              >
                Sau ›
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* NÚT THÊM SẢN PHẨM CHO ADMIN */}
      {user?.role === 'admin' && (
        <Link href="/add-watches" asChild>
          <TouchableOpacity style={styles.fab} activeOpacity={0.8}>
            <Text style={styles.fabIcon}>+</Text>
          </TouchableOpacity>
        </Link>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  container: {
    padding: 16,
    paddingBottom: 90,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#d63384',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cartButton: {
    position: 'relative',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  cartIcon: {
    fontSize: 18,
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: '#d32f2f',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  authButton: {
    backgroundColor: 'transparent',
    paddingVertical: 8,
    paddingHorizontal: 6,
    maxWidth: 110,
  },
  authButtonText: {
    fontSize: 16,
    color: '#d63384',
    fontWeight: '600',
  },
  filterSection: {
    marginBottom: 14,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 9,
    fontSize: 15,
    color: '#222',
  },
  clearBtn: {
    paddingLeft: 8,
    paddingVertical: 4,
  },
  clearBtnText: {
    fontSize: 16,
    color: '#666',
  },
  categoryScroll: {
    gap: 8,
    paddingRight: 8,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e6ea',
  },
  categoryChipActive: {
    backgroundColor: '#d63384',
    borderColor: '#d63384',
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  categoryTextActive: {
    color: '#ffffff',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  emptyText: {
    width: '100%',
    textAlign: 'center',
    color: '#777',
    marginTop: 24,
    fontSize: 14,
  },
  paginationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingVertical: 8,
    gap: 6,
  },
  pageNavBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  pageNavText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  pageBtnDisabled: {
    backgroundColor: '#f1f3f5',
    borderColor: '#e9ecef',
  },
  pageTextDisabled: {
    color: '#adb5bd',
  },
  pageNumbersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    flex: 1,
  },
  pageNumBtn: {
    minWidth: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dee2e6',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  pageNumBtnActive: {
    backgroundColor: '#d63384',
    borderColor: '#d63384',
  },
  pageNumText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  pageNumTextActive: {
    color: '#ffffff',
  },
  fab: {
    position: 'absolute',
    width: 60,
    height: 60,
    backgroundColor: '#d63384',
    borderRadius: 30,
    right: 20,
    bottom: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  fabIcon: {
    fontSize: 32,
    color: 'white',
    fontWeight: '300',
    marginTop: -2,
  },
});