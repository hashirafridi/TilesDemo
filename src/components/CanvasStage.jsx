import React, { useRef, useEffect, useState } from 'react'
import { Stage, Layer } from 'react-konva'
import BathroomScene from './BathroomScene'

function CanvasStage({ setStageRef }) {
  const stageRef = useRef(null)
  const [dimensions, setDimensions] = useState({ width: 1920, height: 1080 })

  useEffect(() => {
    if (stageRef.current) {
      setStageRef(stageRef.current.getStage())
    }
  }, [setStageRef])

  // Make canvas responsive to window size
  useEffect(() => {
    const updateDimensions = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }

    updateDimensions()
    window.addEventListener('resize', updateDimensions)
    return () => window.removeEventListener('resize', updateDimensions)
  }, [])

  return (
    <div className="canvas-container">
      <Stage
        ref={stageRef}
        width={dimensions.width}
        height={dimensions.height}
        style={{ background: '#1a1a1a' }}
      >
        <Layer>
          <BathroomScene />
        </Layer>
      </Stage>
    </div>
  )
}

export default CanvasStage
