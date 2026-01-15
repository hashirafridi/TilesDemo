import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { setSelectedTile, setWallGroutColor, setWallGroutSize } from './store/tileSlice'
import CanvasStage from './components/CanvasStage'
import TilePicker from './components/TilePicker'
import GroutControls from './components/GroutControls'
import './App.css'

function App() {
  const dispatch = useDispatch()
  const selectedTile = useSelector(state => state.tiles.selectedTile)
  const selectedWallId = useSelector(state => state.tiles.selectedWallId)
  const wallGroutSettings = useSelector(state => state.tiles.wallGroutSettings)
  const [stageRef, setStageRef] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Tile images from assets
  const tiles = [
    { id: 'tile1', name: 'Tile 1', image: '/assets/tiles/tile.jfif' },
    { id: 'tile2', name: 'Tile 2', image: '/assets/tiles/tile2.jfif' },
  ]

  // Get grout settings for selected wall (or defaults)
  const currentGroutSettings = selectedWallId && wallGroutSettings[selectedWallId]
    ? wallGroutSettings[selectedWallId]
    : { groutColor: '#ffffff', groutSize: 2 }

  const handleExport = () => {
    if (stageRef) {
      const dataURL = stageRef.toDataURL()
      const link = document.createElement('a')
      link.download = 'bathroom-design.png'
      link.href = dataURL
      link.click()
    }
  }

  const handleGroutColorChange = (color) => {
    if (selectedWallId) {
      dispatch(setWallGroutColor({ wallId: selectedWallId, color }))
    }
  }

  const handleGroutSizeChange = (size) => {
    if (selectedWallId) {
      dispatch(setWallGroutSize({ wallId: selectedWallId, size }))
    }
  }

  return (
    <div className="app">
      {/* Hamburger Menu Button */}
      <button 
        className="hamburger-button"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle menu"
      >
        <span className={sidebarOpen ? 'hamburger-line open' : 'hamburger-line'}></span>
        <span className={sidebarOpen ? 'hamburger-line open' : 'hamburger-line'}></span>
        <span className={sidebarOpen ? 'hamburger-line open' : 'hamburger-line'}></span>
      </button>

      {/* Sidebar */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-content">
          <div className="sidebar-header">
            <h2>Tile Visualizer</h2>
            <button 
              className="close-button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
            >
              ×
            </button>
          </div>
          
          <div className="controls-panel">
            <TilePicker
              tiles={tiles}
              selectedTile={selectedTile}
              onSelectTile={(tile) => dispatch(setSelectedTile(tile))}
            />
            <GroutControls
              groutColor={currentGroutSettings.groutColor}
              groutSize={currentGroutSettings.groutSize}
              onColorChange={handleGroutColorChange}
              onSizeChange={handleGroutSizeChange}
              disabled={!selectedWallId}
            />
            <div className="export-section">
              <button className="export-button" onClick={handleExport}>
                Export Image
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Canvas Stage - Full Screen */}
      <div className="canvas-wrapper">
        <CanvasStage setStageRef={setStageRef} />
      </div>
    </div>
  )
}

export default App
