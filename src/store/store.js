import { configureStore } from '@reduxjs/toolkit'
import tileReducer from './tileSlice'

export const store = configureStore({
  reducer: {
    tiles: tileReducer,
  },
})

