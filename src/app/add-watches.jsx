import React, { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  Image,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';

const API_BASE = 'http://192.168.1.10:3000/api/watches';

export default function AddWatchesScreen() {
  const { id } = useLocalSearchParams();
  const { user, token, loading } = useAuth();

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/auth');
      return;
    }
    if (!loading && user?.role !== 'admin') {
      router.replace('/(tabs)/account');
      return;
    }
    if (id) {
      fetch(API_BASE)
        .then((response) => response.json())
        .then((watches) => {
          const list = Array.isArray(watches) ? watches : [];
          const watch = list.find((item) => String(item._id) === String(id));
          if (watch) {
            setName(watch.name || '');
            setPrice(String(watch.price ?? ''));
            setStock(String(watch.stock ?? ''));
            setCategory(watch.category || '');
          }
        })
        .catch(() => Alert.alert('Lỗi', 'Không thể tải dữ liệu đồng hồ.'));
    }
  }, [loading, user, id]);

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Cần quyền truy cập',
          'Hãy cho phép ứng dụng truy cập thư viện ảnh trong phần Cài đặt.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!result.canceled && result.assets?.length) {
        setImageUri(result.assets[0].uri);
        setSelectedAsset(result.assets[0]);
      }
    } catch (error) {
      console.error('Lỗi mở thư viện ảnh:', error);
      Alert.alert('Không thể mở thư viện', 'Thiết bị không thể mở thư viện ảnh.');
    }
  };

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Cần quyền camera',
          'Hãy cho phép ứng dụng dùng camera trong phần Cài đặt.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.7,
      });

      if (!result.canceled && result.assets?.length) {
        const asset = result.assets[0];
        setImageUri(asset.uri);
        setSelectedAsset({
          ...asset,
          mimeType: asset.mimeType || 'image/jpeg',
        });
      }
    } catch (error) {
      console.error('Lỗi mở camera:', error);
      Alert.alert(
        'Không thể chụp ảnh',
        'Thiết bị không có camera hoặc ứng dụng chưa được cấp quyền.'
      );
    }
  };

  const handleSubmit = async () => {
    if (!name || !price || !stock || !category) {
      Alert.alert(
        'Thiếu thông tin',
        'Vui lòng nhập đầy đủ Tên, Giá, Số lượng và Danh mục!'
      );
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('price', price);
      formData.append('stock', stock);
      formData.append('category', category);

      if (imageUri) {
        const mimeType = selectedAsset?.mimeType || 'image/jpeg';
        const extension = mimeType.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';

        const imageInfo = await FileSystem.getInfoAsync(imageUri);
        if (!imageInfo.exists) {
          throw new Error('ENOENT: ảnh tạm không còn tồn tại. Hãy chụp/chọn lại ảnh.');
        }

        const uploadUri = `${FileSystem.cacheDirectory}anh_${Date.now()}.${extension}`;
        await FileSystem.copyAsync({ from: imageUri, to: uploadUri });

        const uploadInfo = await FileSystem.getInfoAsync(uploadUri);
        if (!uploadInfo.exists) {
          throw new Error('ENOENT: không thể sao lưu ảnh vào bộ nhớ ứng dụng.');
        }

        formData.append('image', {
          uri: uploadUri,
          name: `anh_${Date.now()}.${extension}`,
          type: mimeType,
        });
      }

      const response = await fetch(id ? `${API_BASE}/${id}` : API_BASE, {
        method: id ? 'PATCH' : 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const textData = await response.text();
      if (response.ok) {
        Alert.alert(
          'Thành công',
          id ? 'Cập nhật đồng hồ thành công!' : 'Thêm đồng hồ thành công!'
        );
        setName('');
        setPrice('');
        setStock('');
        setCategory('');
        setImageUri(null);
        setSelectedAsset(null);
      } else {
        Alert.alert('Lỗi từ Server', textData);
      }
    } catch (error) {
      console.error('Lỗi tải ảnh hoặc kết nối:', error);
      Alert.alert(
        'Không thể lưu ảnh',
        error?.message || 'Ảnh không còn tồn tại hoặc không thể kết nối server.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{id ? 'Sửa Thông Tin Đồng Hồ' : 'Thêm Đồng Hồ Mới'}</Text>

      <TextInput
        style={styles.input}
        placeholder="Tên đồng hồ"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Giá"
        value={price}
        onChangeText={setPrice}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Số lượng"
        value={stock}
        onChangeText={setStock}
        keyboardType="numeric"
      />
      <TextInput
        style={styles.input}
        placeholder="Danh mục"
        value={category}
        onChangeText={setCategory}
      />

      <Text style={styles.label}>Ảnh đại diện:</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 }}>
        <TouchableOpacity style={styles.btnImage} onPress={pickImage}>
          <Text style={styles.btnText}>Chọn thư viện</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnImage} onPress={takePhoto}>
          <Text style={styles.btnText}>Chụp ảnh</Text>
        </TouchableOpacity>
      </View>

      {imageUri && <Image source={{ uri: imageUri }} style={styles.previewImage} />}

      <Button
        title={isUploading ? 'Đang lưu...' : id ? 'Cập nhật Đồng Hồ' : 'Lưu vào Database'}
        onPress={handleSubmit}
        color="#ff4081"
        disabled={isUploading}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#fff', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 15, borderRadius: 5 },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  btnImage: {
    flex: 1,
    backgroundColor: '#eee',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  btnText: { fontWeight: 'bold', color: '#333' },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    marginBottom: 20,
    resizeMode: 'cover',
  },
});