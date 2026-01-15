import React from 'react'
import './GroutControls.css'

function GroutControls({ groutColor, groutSize, onColorChange, onSizeChange }) {
  return (
    <div className="grout-controls">
      <h3>Grout Settings</h3>
      
      <div className="control-group">
        <label htmlFor="grout-color">Grout Color</label>
        <div className="color-input-wrapper">
          <input
            id="grout-color"
            type="color"
            value={groutColor}
            onChange={(e) => onColorChange(e.target.value)}
            className="color-input"
          />
          <input
            type="text"
            value={groutColor}
            onChange={(e) => onColorChange(e.target.value)}
            className="color-text-input"
          />
        </div>
      </div>

      <div className="control-group">
        <label htmlFor="grout-size">
          Grout Size: {groutSize}px
        </label>
        <input
          id="grout-size"
          type="range"
          min="0"
          max="10"
          value={groutSize}
          onChange={(e) => onSizeChange(Number(e.target.value))}
          className="slider"
        />
      </div>
    </div>
  )
}

export default GroutControls

