import React from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

export default function SearchFilterView({
  categories = ['Tất Cả'],
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onChangeSearch,
  onReset,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Tìm kiếm mặt hàng..."
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={onChangeSearch}
        />
        {(searchQuery || selectedCategory !== 'Tất Cả') && (
          <TouchableOpacity style={styles.resetBtn} onPress={onReset}>
            <Text style={styles.resetText}>Đặt lại</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        horizontal
        data={categories}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catList}
        renderItem={({ item }) => {
          const active = item === selectedCategory;
          return (
            <TouchableOpacity
              style={[styles.catBtn, active && styles.catBtnActive]}
              onPress={() => onSelectCategory(item)}
            >
              <Text style={[styles.catText, active && styles.catTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 15,
    color: '#222',
  },
  resetBtn: {
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#e9ecef',
  },
  resetText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  catList: {
    gap: 8,
  },
  catBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: '#f1f3f5',
  },
  catBtnActive: {
    backgroundColor: '#d32f2f',
  },
  catText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  catTextActive: {
    color: '#fff',
  },
});