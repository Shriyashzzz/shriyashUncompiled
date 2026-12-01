import { createSlice } from "@reduxjs/toolkit";

export type Theme = "light" | "dark";
const KEY = "uncompiled_cms_theme";

const initialTheme = (): Theme => {
  const saved = localStorage.getItem(KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

export const themeSlice = createSlice({
  name: "theme",
  initialState: { value: initialTheme() },
  reducers: {
    switchTheme: (state) => {
      state.value = state.value === "light" ? "dark" : "light";
      localStorage.setItem(KEY, state.value);
    },
  },
});

export const { switchTheme } = themeSlice.actions;
