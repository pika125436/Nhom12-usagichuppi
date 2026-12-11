import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';

const ACCENT = '#d63384';

export default function AuthScreen() {
  const { user, loading, login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace('/(tabs)');
  }, [loading, user]);

  const goBrowseStore = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  const submit = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập email và mật khẩu.');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập họ tên.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(name.trim(), email.trim(), phone.trim(), password);
      }
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert(mode === 'login' ? 'Đăng nhập thất bại' : 'Đăng ký thất bại', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={ACCENT} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Thanh trên kiểu Shopee: Đóng / Xem hoa ngay */}
          <View style={styles.topBar}>
            <Pressable onPress={goBrowseStore} style={styles.closeBtn} hitSlop={10}>
              <Text style={styles.closeText}>✕</Text>
            </Pressable>

            <Text style={styles.topTitle}>
              {mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}
            </Text>

            <Pressable onPress={goBrowseStore} style={styles.skipBtn}>
              <Text style={styles.skipText}>Xem đồng hồ</Text>
            </Pressable>
          </View>

          <View style={styles.card}>
            <Text style={styles.logo}>⌚ Tiệm Đồng Hồ của usagichuppi</Text>
            <Text style={styles.title}>{mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}</Text>
            <Text style={styles.subtitle}>
              {mode === 'login'
                ? 'Chào mừng bạn quay lại! Đăng nhập để mua sắm và đánh giá.'
                : 'Đăng ký để lưu giỏ hàng, mua hàng và bình luận dễ dàng hơn.'}
            </Text>

            {/* Chuyển tab Đăng nhập / Đăng ký */}
            <View style={styles.tabSwitch}>
              <Pressable
                style={[styles.tabItem, mode === 'login' && styles.tabItemActive]}
                onPress={() => setMode('login')}
              >
                <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>
                  Đăng nhập
                </Text>
              </Pressable>
              <Pressable
                style={[styles.tabItem, mode === 'register' && styles.tabItemActive]}
                onPress={() => setMode('register')}
              >
                <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>
                  Đăng ký
                </Text>
              </Pressable>
            </View>

            {mode === 'register' && (
              <TextInput
                style={[styles.input, focusedField === 'name' && styles.inputFocused]}
                placeholder="Họ và tên"
                value={name}
                onChangeText={setName}
                onFocus={() => setFocusedField('name')}
                onBlur={() => setFocusedField(null)}
                placeholderTextColor="#999"
              />
            )}

            <TextInput
              style={[styles.input, focusedField === 'email' && styles.inputFocused]}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField(null)}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#999"
            />

            {mode === 'register' && (
              <TextInput
                style={[styles.input, focusedField === 'phone' && styles.inputFocused]}
                placeholder="Số điện thoại"
                value={phone}
                onChangeText={setPhone}
                onFocus={() => setFocusedField('phone')}
                onBlur={() => setFocusedField(null)}
                keyboardType="phone-pad"
                placeholderTextColor="#999"
              />
            )}

            <View
              style={[
                styles.passwordWrapper,
                focusedField === 'password' && styles.inputFocused,
              ]}
            >
              <TextInput
                style={styles.passwordInput}
                placeholder="Mật khẩu"
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                placeholderTextColor="#999"
              />
              <Pressable onPress={() => setShowPassword((prev) => !prev)} hitSlop={8}>
                <Text style={styles.togglePw}>{showPassword ? 'Ẩn' : 'Hiện'}</Text>
              </Pressable>
            </View>

            <Pressable style={styles.primaryButton} onPress={submit} disabled={submitting}>
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryText}>
                  {mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}
                </Text>
              )}
            </Pressable>

            <Pressable
              style={styles.switchButton}
              onPress={() => setMode(mode === 'login' ? 'register' : 'login')}
            >
              <Text style={styles.switchText}>
                {mode === 'login' ? 'Chưa có tài khoản? Đăng ký ngay' : 'Đã có tài khoản? Đăng nhập'}
              </Text>
            </Pressable>

            <Pressable style={styles.guestButton} onPress={goBrowseStore}>
              <Text style={styles.guestText}>Tiếp tục xem sản phẩm (Chưa cần đăng nhập)</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff7fb' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    marginBottom: 12,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  closeText: { fontSize: 16, fontWeight: '700', color: ACCENT },
  topTitle: { fontSize: 17, fontWeight: '700', color: '#222' },
  skipBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#f3d1e2',
  },
  skipText: { fontSize: 12, fontWeight: '700', color: ACCENT },
  card: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    elevation: 4,
    shadowColor: ACCENT,
    shadowOpacity: 0.12,
    shadowRadius: 16,
  },
  logo: { fontSize: 20, fontWeight: '700', color: ACCENT, textAlign: 'center', marginBottom: 14 },
  title: { fontSize: 28, fontWeight: '800', color: '#222', textAlign: 'center' },
  subtitle: { color: '#777', textAlign: 'center', marginTop: 6, marginBottom: 18, lineHeight: 20 },
  tabSwitch: {
    flexDirection: 'row',
    backgroundColor: '#f8eef3',
    borderRadius: 12,
    padding: 3,
    marginBottom: 14,
  },
  tabItem: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  tabItemActive: { backgroundColor: '#fff', elevation: 1 },
  tabText: { fontSize: 13, fontWeight: '600', color: '#777' },
  tabTextActive: { color: ACCENT, fontWeight: '700' },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#ead9e1',
    borderRadius: 14,
    paddingHorizontal: 15,
    marginBottom: 12,
    backgroundColor: '#fffafa',
    color: '#222',
  },
  inputFocused: { borderColor: ACCENT, backgroundColor: '#fff' },
  passwordWrapper: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ead9e1',
    borderRadius: 14,
    paddingHorizontal: 15,
    marginBottom: 12,
    backgroundColor: '#fffafa',
  },
  passwordInput: { flex: 1, color: '#222', paddingVertical: 0 },
  togglePw: { fontSize: 12, fontWeight: '700', color: ACCENT, marginLeft: 8 },
  primaryButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: ACCENT,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  switchButton: { marginTop: 16, alignItems: 'center' },
  switchText: { color: ACCENT, fontWeight: '600' },
  guestButton: {
    marginTop: 14,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f5c2dc',
    backgroundColor: '#fff5fa',
    alignItems: 'center',
  },
  guestText: { color: ACCENT, fontWeight: '700', fontSize: 12 },
});