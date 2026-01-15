import { createSlice } from '@reduxjs/toolkit'

const tileSlice = createSlice({
  name: 'tiles',
  initialState: {
    wallTiles: {}, // { wallId: tile }
    wallGroutSettings: {}, // { wallId: { groutColor: '#ffffff', groutSize: 2 } }
    selectedWallId: null,
    selectedTile: null,
  },
  reducers: {
    setSelectedWall: (state, action) => {
      state.selectedWallId = action.payload
    },
    setSelectedTile: (state, action) => {
      state.selectedTile = action.payload
      // Apply tile to selected wall if a wall is selected
      if (state.selectedWallId && action.payload) {
        state.wallTiles[state.selectedWallId] = action.payload
      }
    },
    applyTileToWall: (state, action) => {
      const { wallId, tile } = action.payload
      state.wallTiles[wallId] = tile
    },
    setWallGroutColor: (state, action) => {
      const { wallId, color } = action.payload
      if (!state.wallGroutSettings[wallId]) {
        state.wallGroutSettings[wallId] = { groutColor: '#ffffff', groutSize: 2 }
      }
      state.wallGroutSettings[wallId].groutColor = color
    },
    setWallGroutSize: (state, action) => {
      const { wallId, size } = action.payload
      if (!state.wallGroutSettings[wallId]) {
        state.wallGroutSettings[wallId] = { groutColor: '#ffffff', groutSize: 2 }
      }
      state.wallGroutSettings[wallId].groutSize = size
    },
  },
})

export const { 
  setSelectedWall, 
  setSelectedTile, 
  applyTileToWall, 
  setWallGroutColor, 
  setWallGroutSize 
} = tileSlice.actions

export default tileSlice.reducer
