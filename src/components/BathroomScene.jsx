import React, { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { setSelectedWall } from '../store/tileSlice'
import { Image } from 'react-konva'
import WallArea from './WallArea'
import roomsData from '../data/rooms.json'

function BathroomScene() {
  const dispatch = useDispatch()
  const wallTiles = useSelector(state => state.tiles.wallTiles)
  const selectedWallId = useSelector(state => state.tiles.selectedWallId)
  const wallGroutSettings = useSelector(state => state.tiles.wallGroutSettings)
  
  const [backgroundImage, setBackgroundImage] = useState(null)
  const [currentRoom, setCurrentRoom] = useState(null)

  // Load room data from JSON
  useEffect(() => {
    // For now, use the first room. In future, you can select rooms dynamically
    const room = roomsData.rooms[0]
    setCurrentRoom(room)

    // Load background image
    if (room && room.backgroundImage) {
      const img = new window.Image()
      img.src = room.backgroundImage
      img.onload = () => {
        setBackgroundImage(img)
      }
      img.onerror = () => {
        console.warn('Background image not found:', room.backgroundImage)
      }
    }
  }, [])

  const handleWallClick = (wallId) => {
    const newSelectedWallId = selectedWallId === wallId ? null : wallId
    dispatch(setSelectedWall(newSelectedWallId))
  }

  if (!currentRoom) {
    return null // Loading state
  }

  return (
    <>
      {/* Background image - full screen (will be sized dynamically by canvas) */}
      {backgroundImage && (
        <Image
          image={backgroundImage}
          x={0}
          y={0}
          width={1920}
          height={1080}
          listening={false}
        />
      )}

      {/* Render walls from JSON data */}
      {currentRoom.walls.map((wall) => {
        const wallTile = wallTiles[wall.id] || null
        const wallGrout = wallGroutSettings[wall.id] || { 
          groutColor: wall.defaultGroutColor || '#ffffff', 
          groutSize: wall.defaultGroutSize || 2 
        }
        
        return (
          <WallArea
            key={wall.id}
            id={wall.id}
            points={wall.points}
            baseFill={wall.fill}
            isSelected={selectedWallId === wall.id}
            selectedTile={wallTile}
            groutColor={wallGrout.groutColor}
            groutSize={wallGrout.groutSize}
            tilt={wall.tilt || null}
            perspectiveStrength={wall.perspectiveStrength || 0.03}
            onClick={() => handleWallClick(wall.id)}
          />
        )
      })}
    </>
  )
}

export default BathroomScene
