import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';

const API_URL = 'http://192.168.1.10:3000';

export default function WatchesReviews({
  watchId,
  watchName,
  flowerId,
  flowerName,
}) {
  const { user, token } = useAuth();

  const resolvedId = watchId ?? flowerId;
  const resolvedName = watchName ?? flowerName;

  const itemKey = useMemo(() => {
    if (resolvedId !== undefined && resolvedId !== null && String(resolvedId).trim() !== '') {
      return String(resolvedId).trim();
    }
    if (resolvedName && String(resolvedName).trim() !== '') {
      return `name_${String(resolvedName).trim().toLowerCase()}`;
    }
    return '';
  }, [resolvedId, resolvedName]);

  const [reviews, setReviews] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [filterStar, setFilterStar] = useState(0);

  const fetchReviews = useCallback(async () => {
    if (!itemKey) {
      setReviews([]);
      return;
    }
    setLoadingList(true);
    try {
      const res = await fetch(`${API_URL}/api/reviews/flower/${encodeURIComponent(itemKey)}`);
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setReviews(data);
      } else {
        setReviews([]);
      }
    } catch (e) {
      console.error('Lỗi tải bình luận từ MongoDB:', e);
    } finally {
      setLoadingList(false);
    }
  }, [itemKey]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const stats = useMemo(() => {
    const total = reviews.length;
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;

    reviews.forEach((r) => {
      const s = Math.min(5, Math.max(1, Number(r.rating) || 5));
      counts[s] += 1;
      sum += s;
    });

    const average = total > 0 ? (sum / total).toFixed(1) : '0.0';
    return { total, counts, average };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    if (filterStar === 0) return reviews;
    return reviews.filter((r) => Number(r.rating) === filterStar);
  }, [reviews, filterStar]);

  const currentUserId = String(user?.id || user?._id || '');

  const isOwner = (review) => {
    if (!user || !currentUserId) return false;
    const reviewOwnerId = String(review.userId?._id || review.userId || '');
    return reviewOwnerId === currentUserId;
  };

  const authHeaders = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const handleSubmit = async () => {
    if (!user) {
      Alert.alert('Yêu cầu đăng nhập', 'Bạn cần đăng nhập để viết đánh giá.', [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Đăng nhập', onPress: () => router.push('/auth') },
      ]);
      return;
    }

    if (!itemKey) {
      Alert.alert('Lỗi', 'Không xác định được mã đồng hồ.');
      return;
    }

    const trimmed = comment.trim();
    if (!trimmed) {
      Alert.alert('Thiếu nội dung', 'Vui lòng nhập nhận xét của bạn về sản phẩm.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        const target = reviews.find((r) => (r._id || r.id) === editingId);
        if (!target || !isOwner(target)) {
          Alert.alert('Không có quyền', 'Bạn chỉ có thể sửa bình luận của chính mình.');
          return;
        }

        const res = await fetch(`${API_URL}/api/reviews/${editingId}`, {
          method: 'PATCH',
          headers: authHeaders,
          body: JSON.stringify({
            rating,
            comment: trimmed,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Không thể cập nhật bình luận');

        setEditingId(null);
        setComment('');
        setRating(5);
        await fetchReviews();
        Alert.alert('Thành công', 'Đã cập nhật bình luận trên hệ thống.');
      } else {
        const res = await fetch(`${API_URL}/api/reviews`, {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({
            flowerId: itemKey,
            rating,
            comment: trimmed,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Không thể gửi bình luận');

        setComment('');
        setRating(5);
        await fetchReviews();
      }
    } catch (error) {
      Alert.alert('Lỗi', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (review) => {
    if (!isOwner(review)) return;
    setEditingId(review._id || review.id);
    setRating(Number(review.rating) || 5);
    setComment(review.comment || '');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setComment('');
    setRating(5);
  };

  const handleDelete = (review) => {
    if (!isOwner(review)) return;
    const reviewId = review._id || review.id;

    Alert.alert('Xóa bình luận', 'Bạn có chắc muốn xóa đánh giá này không?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            const res = await fetch(`${API_URL}/api/reviews/${reviewId}`, {
              method: 'DELETE',
              headers: authHeaders,
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Không thể xóa bình luận');

            if (editingId === reviewId) handleCancelEdit();
            await fetchReviews();
          } catch (error) {
            Alert.alert('Lỗi', error.message);
          }
        },
      },
    ]);
  };

  const renderStars = (count, size = 14) => {
    const safeCount = Math.min(5, Math.max(0, Number(count) || 0));
    return (
      <Text style={{ fontSize: size, color: '#f59e0b', letterSpacing: 1 }}>
        {'★'.repeat(safeCount)}
        <Text style={{ color: '#d1d5db' }}>{'★'.repeat(5 - safeCount)}</Text>
      </Text>
    );
  };

  const formatDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? String(iso) : d.toLocaleDateString('vi-VN');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>⭐ Đánh giá & Nhận xét ({stats.total})</Text>

      <View style={styles.summaryBox}>
        <View style={styles.scoreCol}>
          <Text style={styles.bigScore}>{stats.average}</Text>
          {renderStars(Math.round(Number(stats.average)), 15)}
          <Text style={styles.totalCount}>{stats.total} lượt đánh giá</Text>
        </View>

        <View style={styles.barsCol}>
          {[5, 4, 3, 2, 1].map((star) => {
            const count = stats.counts[star];
            const pct = stats.total > 0 ? (count / stats.total) * 100 : 0;
            return (
              <TouchableOpacity
                key={star}
                style={styles.barRow}
                onPress={() => setFilterStar(filterStar === star ? 0 : star)}
              >
                <Text style={styles.barLabel}>{star}</Text>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${pct}%` }]} />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.filterRow}>
        {[0, 5, 4, 3, 2, 1].map((star) => {
          const active = filterStar === star;
          return (
            <TouchableOpacity
              key={star}
              style={[styles.filterChip, active && styles.filterChipActive]}
              onPress={() => setFilterStar(star)}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>
                {star === 0 ? 'Tất cả' : `${star} ★`}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.formBox}>
        <Text style={styles.formTitle}>
          {editingId ? '✏️ Chỉnh sửa đánh giá của bạn' : `Đánh giá "${resolvedName || 'sản phẩm'}"`}
        </Text>

        <View style={styles.starSelectRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => setRating(star)} style={styles.starTouch}>
              <Text style={[styles.starSelectIcon, star <= rating && styles.starSelected]}>
                ★
              </Text>
            </TouchableOpacity>
          ))}
          <Text style={styles.ratingHint}>({rating}/5 sao)</Text>
        </View>

        <TextInput
          style={styles.input}
          placeholder={
            user ? 'Chia sẻ cảm nhận của bạn về đồng hồ này...' : 'Đăng nhập để viết bình luận...'
          }
          value={comment}
          onChangeText={setComment}
          multiline
          numberOfLines={3}
        />

        <View style={styles.formActions}>
          {editingId && (
            <TouchableOpacity style={styles.cancelEditBtn} onPress={handleCancelEdit} disabled={submitting}>
              <Text style={styles.cancelEditText}>Hủy sửa</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={submitting}>
            {submitting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.submitText}>
                {editingId ? 'Lưu cập nhật' : 'Gửi đánh giá'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {loadingList ? (
        <ActivityIndicator size="small" color="#d63384" style={{ marginVertical: 14 }} />
      ) : filteredReviews.length === 0 ? (
        <Text style={styles.emptyText}>Chưa có đánh giá nào ở mục này.</Text>
      ) : (
        filteredReviews.map((item) => {
          const itemId = item._id || item.id;
          const canModify = isOwner(item);
          return (
            <View key={itemId} style={styles.reviewItem}>
              <View style={styles.reviewHeader}>
                <View style={styles.avatarMini}>
                  <Text style={styles.avatarMiniText}>
                    {(item.userName || 'K').charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.reviewerName}>
                    {item.userName} {canModify ? '(Bạn)' : ''}
                  </Text>
                  <View style={styles.metaRow}>
                    {renderStars(item.rating, 13)}
                    <Text style={styles.dateText}>
                      {'  '}•{' '}
                      {item.updatedAt && item.updatedAt !== item.createdAt
                        ? `Đã sửa ${formatDate(item.updatedAt)}`
                        : formatDate(item.createdAt)}
                    </Text>
                  </View>
                </View>

                {canModify && (
                  <View style={styles.ownerActions}>
                    <TouchableOpacity onPress={() => handleStartEdit(item)} style={styles.ownerBtn}>
                      <Text style={styles.editLink}>Sửa</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDelete(item)} style={styles.ownerBtn}>
                      <Text style={styles.deleteLink}>Xóa</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              <Text style={styles.commentBody}>{item.comment}</Text>
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  heading: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 10,
  },
  summaryBox: {
    flexDirection: 'row',
    backgroundColor: '#fff7fb',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  scoreCol: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingRight: 14,
    borderRightWidth: 1,
    borderRightColor: '#f1d5e3',
    minWidth: 95,
  },
  bigScore: {
    fontSize: 34,
    fontWeight: '800',
    color: '#222',
  },
  totalCount: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
  },
  barsCol: {
    flex: 1,
    paddingLeft: 14,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 2,
  },
  barLabel: {
    width: 14,
    fontSize: 12,
    fontWeight: '600',
    color: '#444',
  },
  barTrack: {
    flex: 1,
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    marginLeft: 6,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#d63384',
    borderRadius: 4,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  filterChip: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  filterChipActive: {
    backgroundColor: '#d63384',
    borderColor: '#d63384',
  },
  filterText: {
    fontSize: 12,
    color: '#444',
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#fff',
  },
  formBox: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ececec',
  },
  formTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#333',
    marginBottom: 6,
  },
  starSelectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  starTouch: {
    paddingRight: 4,
  },
  starSelectIcon: {
    fontSize: 26,
    color: '#d1d5db',
  },
  starSelected: {
    color: '#f59e0b',
  },
  ratingHint: {
    marginLeft: 8,
    fontSize: 12,
    color: '#666',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    minHeight: 68,
    textAlignVertical: 'top',
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
    gap: 8,
  },
  cancelEditBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#e5e7eb',
  },
  cancelEditText: {
    color: '#374151',
    fontWeight: '600',
    fontSize: 13,
  },
  submitBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#d63384',
  },
  submitText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    fontSize: 13,
    marginVertical: 14,
  },
  reviewItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f1f1',
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  avatarMini: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#d63384',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  avatarMiniText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  reviewerName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#222',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 1,
  },
  dateText: {
    fontSize: 11,
    color: '#888',
  },
  ownerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  ownerBtn: {
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  editLink: {
    color: '#1976d2',
    fontSize: 12,
    fontWeight: '700',
  },
  deleteLink: {
    color: '#dc3545',
    fontSize: 12,
    fontWeight: '700',
  },
  commentBody: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginLeft: 38,
  },
});