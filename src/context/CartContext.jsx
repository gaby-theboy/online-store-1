import { createContext, useState, useEffect } from 'react';
import { updateCart as wixUpdateCart, getCart as wixGetCart } from '../api/wixApi';

export const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [notification, setNotification] = useState('');
  const [userId, setUserId] = useState(null);

  // Get userId from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUserId(userData.id);
        loadCartFromWix(userData.id);
      } catch (error) {
        console.error('Failed to get user ID:', error);
        loadCartFromLocalStorage();
      }
    } else {
      loadCartFromLocalStorage();
    }
  }, []);

  // Load cart from Wix
  const loadCartFromWix = async (id) => {
    try {
      const data = await wixGetCart(id);
      setCart(data.items || []);
    } catch (error) {
      console.warn('Failed to load cart from Wix, using localStorage:', error);
      loadCartFromLocalStorage();
    }
  };

  // Load cart from localStorage as fallback
  const loadCartFromLocalStorage = () => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        console.error('Failed to load cart from localStorage:', error);
      }
    }
  };

  // Save cart to localStorage (always for offline support)
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));

    // Also save to Wix if user is logged in
    if (userId) {
      saveCartToWix();
    }
  }, [cart, userId]);

  const saveCartToWix = async () => {
    try {
      await wixUpdateCart(userId, { items: cart });
    } catch (error) {
      console.warn('Failed to save cart to Wix:', error);
      // Cart is still saved locally, so no data is lost
    }
  };

  const addToCart = (product) => {
    console.log('addToCart called with:', product);
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.name === product.name);
      if (existingItem) {
        return prevCart.map((item) =>
          item.name === product.name
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });

    showNotification('Product added to Bag! 🛒');
  };

  const removeFromCart = (productName) => {
    setCart((prevCart) => prevCart.filter((item) => item.name !== productName));
  };

  const updateQuantity = (productName, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productName);
    } else {
      setCart((prevCart) =>
        prevCart.map((item) =>
          item.name === productName ? { ...item, quantity } : item
        )
      );
    }
  };

  const clearCart = () => {
    setCart([]);
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(''), 2000);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalPrice,
        getTotalItems,
        notification,
        showNotification,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
