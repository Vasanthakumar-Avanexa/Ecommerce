// store/userSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isLoggedIn: false,
  user: null,
  cart: [],
  orders: [],
  scanHistory: [], 
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    login(state, action) {
      const user = action.payload;
      state.isLoggedIn = true;
      state.user = user && typeof user === 'object' ? JSON.parse(JSON.stringify(user)) : user;
    },
    logout(state) {
      state.isLoggedIn = false;
      state.user = null;
      state.cart = [];
      state.orders = [];
      state.scanHistory = [];
    },
    addToCart(state, action) {
      if (!Array.isArray(state.cart)) state.cart = [];
      const item = action.payload;
      const existing = state.cart.find(i => i.productId === item.productId);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.cart.push({ ...item, quantity: 1 });
      }
    },
    removeFromCart(state, action) {
      state.cart = state.cart.filter(i => i.productId !== action.payload);
    },
    updateCartQuantity(state, action) {
      const { productId, quantity } = action.payload;
      const item = state.cart.find(i => i.productId === productId);
      if (item && quantity > 0) item.quantity = quantity;
    },
    clearCart(state) {
      state.cart = [];
    },
    placeOrder(state, action) {
      const { paymentId, totalAmount } = action.payload;

      if (!Array.isArray(state.orders)) {
        state.orders = [];
      }

      const order = {
        id: `ORD-${Date.now()}`,
        paymentId,
        totalAmount,
        items: [...state.cart],
        date: new Date().toISOString(),
        status: 'Delivered',
      };

      state.orders.push(order);
      state.cart = [];
    },
    addScanHistory(state, action) {
      const newScan = action.payload;
      if (!Array.isArray(state.scanHistory)) {
        state.scanHistory = [];
      }
      state.scanHistory = [newScan, ...state.scanHistory.filter(s => s !== newScan)].slice(0, 5);
    },
  },
});

export const {
  login,
  logout,
  addToCart,
  removeFromCart,
  updateCartQuantity,
  clearCart,
  placeOrder,
  addScanHistory, 
} = userSlice.actions;

export default userSlice.reducer;