import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  primaryColor: '#0284c7',
  isDarkMode: false,
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setPrimaryColor: (state, action) => {
      state.primaryColor = action.payload;
    },
    toggleDarkMode: (state) => {
      state.isDarkMode = !state.isDarkMode;
    },
    setTheme: (state, action) => {
      return { ...state, ...action.payload };
    }
  },
});

export const { setPrimaryColor, toggleDarkMode, setTheme } = themeSlice.actions;
export default themeSlice.reducer;
