import { configureStore } from "@reduxjs/toolkit";
import { authSlice, authStateType } from "./authSlice";
import { themeSlice, type Theme } from "./themeSlice";

const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    theme: themeSlice.reducer,
  },
});

export type RootState = {
  auth: { value: authStateType };
  theme: { value: Theme };
};

export type AppDispatch = typeof store.dispatch;
export default store;
