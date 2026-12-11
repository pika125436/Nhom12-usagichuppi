import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import * as ImagePicker from 'expo-image-picker';

export default function AccountScreen() {
  const { user, loading, logout, updateProfile, updateAvatar } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [localAvatar, setLocalAvatar] = useState(null);

  const toggleEditing = () => {
    if (!editing) {
      setName(user?.name || '');
      setPhone(user?.phone || '');
    }
    setEditing((value) => !value);
  };

  const save = async () => {
    setSaving(true);
    try {
      await updateProfile(name.trim(), phone.trim());
      setEditing(false);
      Alert.alert('Thành công', 'Đã cập nhật thông tin tài khoản.');
    } catch (error) {
      Alert.alert('Không thể cập nhật', error.message);
    } finally {
      setSaving(false);
    }
  };

  const signOut = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng xuất', style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/auth');
        },
      },
    ]);
  };

  const uploadAvatar = async (result) => {
    if (result.canceled || !result.assets?.length) return;
    const pickedUri = result.assets[0].uri;
    setLocalAvatar(pickedUri);
    setAvatarLoading(true);
    try {
      await updateAvatar(pickedUri);
      Alert.alert('Thành công', 'Đã cập nhật ảnh đại diện.');
    } catch (error) {
      Alert.alert('Không thể cập nhật ảnh', error.message);
    } finally {
      setAvatarLoading(false);
    }
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Cần quyền truy cập', 'Hãy cho phép truy cập thư viện ảnh.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    await uploadAvatar(result);
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Cần quyền camera', 'Hãy cho phép truy cập camera.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    await uploadAvatar(result);
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#d63384" /></View>;
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.guestContainer}>
          <Text style={styles.guestText}>Vui lòng đăng nhập để xem thông tin tài khoản.</Text>
          <Pressable style={styles.loginButton} onPress={() => router.push('/auth')}>
            <Text style={styles.loginButtonText}>Đăng nhập</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const initials = (user.name || '')
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const displayAvatar = localAvatar || user.avatarUrl;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            {displayAvatar ? (
              <Image source={{ uri: displayAvatar }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>{initials || 'U'}</Text>
            )}
            {avatarLoading && (
              <View style={styles.avatarLoading}><ActivityIndicator color="#fff" /></View>
            )}
          </View>

          <View style={styles.avatarActions}>
            <Pressable style={styles.avatarButton} onPress={pickImage} disabled={avatarLoading}>
              <Text style={styles.avatarButtonText}>🖼️ Chọn ảnh</Text>
            </Pressable>
            <Pressable style={styles.avatarButton} onPress={takePhoto} disabled={avatarLoading}>
              <Text style={styles.avatarButtonText}>📷 Chụp ảnh</Text>
            </Pressable>
          </View>

          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={[styles.roleBadge, user.role === 'admin' && styles.adminBadge]}>
            <Text style={styles.roleText}>{user.role === 'admin' ? 'Quản trị viên' : 'Khách hàng'}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardTitle}>Thông tin tài khoản</Text>
            <Pressable onPress={toggleEditing}>
              <Text style={styles.editText}>{editing ? 'Hủy' : 'Chỉnh sửa'}</Text>
            </Pressable>
          </View>

          <Text style={styles.label}>Họ và tên</Text>
          {editing ? (
            <TextInput style={styles.input} value={name} onChangeText={setName} />
          ) : (
            <Text style={styles.value}>{user.name}</Text>
          )}

          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{user.email}</Text>

          <Text style={styles.label}>Số điện thoại</Text>
          {editing ? (
            <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          ) : (
            <Text style={styles.value}>{user.phone || 'Chưa cập nhật'}</Text>
          )}

          {editing && (
            <Pressable style={styles.saveButton} onPress={save} disabled={saving}>
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Lưu thay đổi</Text>}
            </Pressable>
          )}
        </View>

        {user.role === 'customer' && (
          <Pressable
            style={styles.shoppingButton}
            onPress={() => router.push('/(tabs)')}
          >
            <Text style={styles.shoppingText}>🛍️ Mua hàng</Text>
          </Pressable>
        )}

        <Pressable style={styles.logoutButton} onPress={signOut}>
          <Text style={styles.logoutText}>Đăng xuất</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff7fb' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 20, paddingBottom: 120 },
  profileHeader: { alignItems: 'center', marginBottom: 18 },
  avatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: '#d63384', alignItems: 'center', justifyContent: 'center', marginBottom: 10, overflow: 'hidden' },
  avatarImage: { width: '100%', height: '100%', borderRadius: 44 },
  avatarText: { color: '#fff', fontSize: 28, fontWeight: '800' },
  avatarLoading: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', borderRadius: 44, backgroundColor: 'rgba(0, 0, 0, 0.3)' },
  avatarActions: { flexDirection: 'row', justifyContent: 'center', marginBottom: 10 },
  avatarButton: { height: 32, borderRadius: 16, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, marginHorizontal: 4, elevation: 2 },
  avatarButtonText: { color: '#d63384', fontWeight: '700', fontSize: 14 },
  name: { fontSize: 22, fontWeight: '800', color: '#222' },
  email: { color: '#777', marginTop: 4 },
  roleBadge: { backgroundColor: '#777', borderRadius: 12, paddingVertical: 4, paddingHorizontal: 10, marginTop: 8 },
  adminBadge: { backgroundColor: '#d63384' },
  roleText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 18, elevation: 3, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10 },
  cardTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardTitle: { fontSize: 18, fontWeight: '800', color: '#222' },
  editText: { color: '#d63384', fontWeight: '700' },
  label: { color: '#999', fontSize: 13, marginTop: 12 },
  value: { color: '#222', fontSize: 16, marginTop: 4 },
  input: { height: 46, borderWidth: 1, borderColor: '#ead9e1', borderRadius: 10, paddingHorizontal: 12, marginTop: 6, backgroundColor: '#fffafa' },
  saveButton: { height: 48, borderRadius: 12, backgroundColor: '#d63384', alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  saveText: { color: '#fff', fontWeight: '700' },
  logoutButton: { height: 50, borderRadius: 14, borderWidth: 1, borderColor: '#d63384', alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  logoutText: { color: '#d63384', fontWeight: '800' },
  guestContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  guestText: { fontSize: 16, color: '#555', textAlign: 'center', marginBottom: 20 },
  loginButton: { height: 50, borderRadius: 12, backgroundColor: '#d63384', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  loginButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  shoppingButton: { height: 50, borderRadius: 14, backgroundColor: '#d63384', alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  shoppingText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});