import React from 'react'
import './TilePicker.css'

function TilePicker({ tiles, selectedTile, onSelectTile }) {
  return (
    <div className="tile-picker">
      <h3>Select Tile</h3>
      <div className="tile-list">
        {tiles.map((tile) => (
          <div
            key={tile.id}
            className={`tile-item ${selectedTile?.id === tile.id ? 'selected' : ''}`}
            onClick={() => onSelectTile(tile)}
          >
            <div className="tile-preview">
              {tile.image ? (
                <img
                  src={tile.image}
                  alt={tile.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{ width: '100%', height: '100%', backgroundColor: tile.color || '#ffffff' }} />
              )}
            </div>
            <span className="tile-name">{tile.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default TilePicker

