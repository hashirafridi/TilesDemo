import React, { useState, useEffect, useRef } from 'react'
import { Shape } from 'react-konva'

function WallArea({
  id,
  points,
  baseFill,
  isSelected,
  selectedTile,
  groutColor,
  groutSize,
  tilt,
  perspectiveStrength = 0.03,
  onClick,
}) {
  const [isHovered, setIsHovered] = useState(false)
  const [patternImage, setPatternImage] = useState(null)
  const [tileImage, setTileImage] = useState(null)
  const shapeRef = useRef(null)

  // Check if wall is tilted
  const isTilted = tilt === 'left' || tilt === 'right'

  // Create a tile pattern image whenever tile, grout color, or size changes
  useEffect(() => {
    if (selectedTile && selectedTile.image) {
      // Load the tile image
      const tileImg = new window.Image()
      tileImg.crossOrigin = 'anonymous'
      
      tileImg.onload = () => {
        // Calculate tile size (landscape orientation - wider than tall, increased size)
        const tileWidth = 120  // Landscape width (increased from 60)
        const tileHeight = 80  // Landscape height (increased from 40)
        const patternWidth = tileWidth + groutSize * 2
        const patternHeight = tileHeight + groutSize * 2
        
        // For tilted walls, we'll render row-by-row, so store the tile image
        if (isTilted) {
          setTileImage(tileImg)
          setPatternImage(null) // Don't use pattern for tilted walls
        } else {
          // For normal walls, create pattern image
          const canvas = document.createElement('canvas')
          canvas.width = patternWidth
          canvas.height = patternHeight
          const ctx = canvas.getContext('2d')

          // Fill with grout color
          ctx.fillStyle = groutColor
          ctx.fillRect(0, 0, patternWidth, patternHeight)

          // Draw tile image (with grout spacing, landscape orientation)
          ctx.drawImage(
            tileImg,
            groutSize,
            groutSize,
            tileWidth,
            tileHeight
          )

          // Convert canvas to image for pattern
          const patternImg = new window.Image()
          patternImg.onload = () => {
            setPatternImage(patternImg)
          }
          patternImg.src = canvas.toDataURL()
          setTileImage(null)
        }
      }
      
      tileImg.onerror = () => {
        console.error('Failed to load tile image:', selectedTile.image)
        setPatternImage(null)
        setTileImage(null)
      }
      
      tileImg.src = selectedTile.image
    } else {
      setPatternImage(null)
      setTileImage(null)
    }
  }, [selectedTile, groutColor, groutSize, isTilted]) // Removed isSelected from dependencies

  // Determine fill color/style
  const getFill = () => {
    if (patternImage) {
      return undefined // Pattern will be used via fillPatternImage
    }
    if (isHovered) {
      return '#c0c0c0' // Highlight color
    }
    return baseFill
  }

  // Calculate wall bounds for tilted rendering
  const getWallBounds = () => {
    const xCoords = points.filter((_, i) => i % 2 === 0)
    const yCoords = points.filter((_, i) => i % 2 === 1)
    return {
      minX: Math.min(...xCoords),
      maxX: Math.max(...xCoords),
      minY: Math.min(...yCoords),
      maxY: Math.max(...yCoords),
    }
  }

  // Render tilted wall with perspective
  const renderTiltedWall = (context, shape) => {
    if (!tileImage || !selectedTile) {
      // No tile, just fill with base color
      context.beginPath()
      context.moveTo(points[0], points[1])
      for (let i = 2; i < points.length; i += 2) {
        context.lineTo(points[i], points[i + 1])
      }
      context.closePath()
      context.fillStyle = getFill()
      context.fill()
      return
    }

    const bounds = getWallBounds()
    const wallHeight = bounds.maxY - bounds.minY
    const wallWidth = bounds.maxX - bounds.minX
    
    // Base tile dimensions
    const baseTileWidth = 120
    const baseTileHeight = 80
    const tileWithGroutWidth = baseTileWidth + groutSize * 2
    const tileWithGroutHeight = baseTileHeight + groutSize * 2

    // Create a temporary canvas for each tile with grout
    const tileCanvas = document.createElement('canvas')
    tileCanvas.width = tileWithGroutWidth
    tileCanvas.height = tileWithGroutHeight
    const tileCtx = tileCanvas.getContext('2d')
    
    // Fill with grout color
    tileCtx.fillStyle = groutColor
    tileCtx.fillRect(0, 0, tileWithGroutWidth, tileWithGroutHeight)
    
    // Draw tile with grout spacing
    tileCtx.drawImage(
      tileImage,
      groutSize,
      groutSize,
      baseTileWidth,
      baseTileHeight
    )

    // Draw the wall polygon path for clipping
    context.beginPath()
    context.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) {
      context.lineTo(points[i], points[i + 1])
    }
    context.closePath()
    context.save()
    context.clip()

    // Render tiles row by row from bottom to top
    // Start from bottom (largest tiles) and work up (smaller tiles)
    let currentY = bounds.maxY
    let rowIndex = 0
    
    while (currentY > bounds.minY) {
      // Calculate scale: larger at bottom (rowIndex 0), smaller at top
      // Scale decreases as rowIndex increases
      const scale = Math.max(0.3, 1 - rowIndex * perspectiveStrength) // Clamp minimum to 0.3
      
      const scaledTileHeight = tileWithGroutHeight * scale
      const scaledTileWidth = tileWithGroutWidth * scale
      
      // Calculate Y position for this row
      // Position at currentY, then move up by scaled height for next row
      const rowY = currentY - scaledTileHeight
      
      // Calculate number of tiles per row
      const tilesPerRow = Math.ceil(wallWidth / scaledTileWidth) + 2 // Extra for overlap
      
      // Render tiles in this row
      for (let colIndex = 0; colIndex < tilesPerRow; colIndex++) {
        const x = bounds.minX + (colIndex * scaledTileWidth)
        
        // Draw scaled tile
        context.save()
        context.translate(x, rowY)
        context.scale(scale, scale)
        context.drawImage(tileCanvas, 0, 0)
        context.restore()
      }
      
      // Move up for next row (using scaled height to avoid gaps)
      currentY = rowY
      rowIndex++
      
      // Safety check to prevent infinite loop
      if (rowIndex > 100) break
    }

    context.restore()
  }

  return (
    <Shape
      ref={shapeRef}
      sceneFunc={(context, shape) => {
        // Draw the polygon path
        context.beginPath()
        context.moveTo(points[0], points[1])
        for (let i = 2; i < points.length; i += 2) {
          context.lineTo(points[i], points[i + 1])
        }
        context.closePath()

        // For tilted walls, use special perspective rendering
        if (isTilted && selectedTile) {
          renderTiltedWall(context, shape)
        } else {
          // Normal rendering for non-tilted walls
          // Apply fill
          if (patternImage) {
            // Use pattern fill (show pattern if tile is applied, regardless of selection)
            const pattern = context.createPattern(patternImage, 'repeat')
            context.fillStyle = pattern
          } else {
            context.fillStyle = getFill()
          }
          context.fill()
        }

        // Draw stroke
        context.strokeStyle = isSelected ? '#007bff' : isHovered ? '#666' : '#999'
        context.lineWidth = isSelected ? 3 : 1
        context.stroke()

        // Update shape's fill for hit detection
        shape.fill(getFill() || baseFill)
      }}
      hitFunc={(context, shape) => {
        // Define hit detection area - same as the polygon
        context.beginPath()
        context.moveTo(points[0], points[1])
        for (let i = 2; i < points.length; i += 2) {
          context.lineTo(points[i], points[i + 1])
        }
        context.closePath()
        context.fillStrokeShape(shape)
      }}
      fill={getFill() || baseFill}
      stroke={isSelected ? '#007bff' : isHovered ? '#666' : '#999'}
      strokeWidth={isSelected ? 3 : 1}
      listening={true}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false)
        document.body.style.cursor = 'default'
      }}
      onMouseOver={() => {
        document.body.style.cursor = 'pointer'
      }}
    />
  )
}

export default WallArea
