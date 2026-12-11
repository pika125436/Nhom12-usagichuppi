import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CartContext = createContext();
const CART_STORAGE_KEY = '@watch_shop_cart_v1';

// Tạo khóa định danh riêng cho từng mặt hàng
const getCartKey = (item) => {
  if (!item) return '';
  if (item._id !== undefined && item._id !== null && item._id !== '') {
    return `mongo_${String(item._id)}`;
  }
  if (item.id !== undefined && item.id !== null && item.id !== '') {
    return `local_${String(item.id)}`;
  }
  return `item_${String(item.name || '').trim().toLowerCase()}_${Number(item.price || 0)}`;
};

// Kiểm tra xem item trong giỏ có khớp với tham số id/item được truyền vào không
const isSameCartItem = (item, idOrItem) => {
  if (!item || idOrItem === undefined || idOrItem === null) return false;
  if (typeof idOrItem === 'object') {
    return getCartKey(item) === getCartKey(idOrItem);
  }
  return (
    (item._id !== undefined && String(item._id) === String(idOrItem)) ||
    (item.id !== undefined && String(item.id) === String(idOrItem)) ||
    getCartKey(item) === String(idOrItem)
  );
};

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  // Tải lại giỏ hàng đã lưu khi khởi động/reload app
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(CART_STORAGE_KEY)
      .then((saved) => {
        if (!active || !saved) return;
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validItems = parsed.filter((item) => item && typeof item === 'object');
          setCart(validItems);
        }
      })
      .catch((error) => {
        console.warn('Lỗi khôi phục giỏ hàng:', error);
      })
      .finally(() => {
        if (active) setHydrated(true);
      });

    return () => {
      active = false;
    };
  }, []);

  // Tự động lưu giỏ hàng mỗi khi cart thay đổi
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart)).catch((error) => {
      console.warn('Lỗi lưu giỏ hàng:', error);
    });
  }, [cart, hydrated]);

  // Thêm sản phẩm vào giỏ
  const addToCart = (flower, qty = 1) => {
    const addQty = Math.max(1, Number(qty) || 1);
    const targetKey = getCartKey(flower);

    setCart((prev) => {
      const existing = prev.find((item) => getCartKey(item) === targetKey);
      const maxStock = Number(flower.stock ?? 999);

      if (existing) {
        const currentQty = Number(existing.quantity) || 0;
        const newQty = currentQty + addQty;
        if (newQty > maxStock) {
          Alert.alert('Thông báo', `Chỉ còn ${maxStock} sản phẩm trong kho!`);
          return prev;
        }
        return prev.map((item) =>
          getCartKey(item) === targetKey ? { ...item, quantity: newQty } : item
        );
      }

      if (addQty > maxStock) {
        Alert.alert('Thông báo', `Chỉ còn ${maxStock} sản phẩm trong kho!`);
        return prev;
      }
      return [...prev, { ...flower, quantity: addQty }];
    });
  };

  // Tăng / Giảm 1 đơn vị
  const updateQuantity = (idOrItem, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (!isSameCartItem(item, idOrItem)) return item;
          const maxStock = Number(item.stock ?? 999);
          const nextQty = (Number(item.quantity) || 0) + delta;
          if (nextQty > maxStock) {
            Alert.alert('Hết hàng', `Tồn kho tối đa là ${maxStock}`);
            return item;
          }
          return { ...item, quantity: nextQty };
        })
        .filter((item) => Number(item.quantity) > 0)
    );
  };

  // Nhập trực tiếp số lượng từ bàn phím
  const setExactQuantity = (idOrItem, textValue) => {
    const cleaned = textValue.replace(/[^0-9]/g, '');
    const parsed = parseInt(cleaned, 10);

    setCart((prev) =>
      prev.map((item) => {
        if (!isSameCartItem(item, idOrItem)) return item;
        const maxStock = Number(item.stock ?? 999);

        if (cleaned === '') {
          return { ...item, quantity: '' };
        }
        if (parsed > maxStock) {
          Alert.alert('Vượt tồn kho', `Chỉ còn tối đa ${maxStock} sản phẩm`);
          return { ...item, quantity: maxStock };
        }
        return { ...item, quantity: parsed };
      })
    );
  };

  // Khi rời ô nhập (onBlur): nếu trống hoặc 0 thì đưa về 1
  const normalizeQuantity = (idOrItem) => {
    setCart((prev) =>
      prev.map((item) => {
        if (!isSameCartItem(item, idOrItem)) return item;
        const validQty = !item.quantity || Number(item.quantity) < 1 ? 1 : Number(item.quantity);
        return { ...item, quantity: validQty };
      })
    );
  };

  const removeFromCart = (idOrItem) => {
    setCart((prev) => prev.filter((item) => !isSameCartItem(item, idOrItem)));
  };

  const clearCart = () => setCart([]);

  const totalAmount = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0
  );

  const totalItems = cart.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        setExactQuantity,
        normalizeQuantity,
        removeFromCart,
        clearCart,
        totalAmount,
        totalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);