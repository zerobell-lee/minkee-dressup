import { useCallback, useState } from "react"
import parts from "../data/parts"

const emptyEquipped = () =>
  Object.fromEntries(Object.keys(parts).map(category => [category, []]))

export const NO_BACKGROUND = { type: "none", value: null }

// 장착 상태(카테고리별 pointingIndex 배열, 장착한 순서 = 쌓이는 순서), 부위별 색, 배경을 관리한다.
export default function useDressup() {
  const [equipped, setEquipped] = useState(emptyEquipped)
  const [colors, setColors] = useState({})
  const [background, setBackground] = useState(NO_BACKGROUND)

  const toggleItem = useCallback((category, pointingIndex) => {
    setEquipped(prev => {
      const current = prev[category]
      const next = current.includes(pointingIndex)
        ? current.filter(i => i !== pointingIndex)
        : [...current, pointingIndex]
      return { ...prev, [category]: next }
    })
  }, [])

  const clearCategory = useCallback(category => {
    setEquipped(prev => ({ ...prev, [category]: [] }))
  }, [])

  const setColor = useCallback((subPartId, color) => {
    setColors(prev => ({ ...prev, [subPartId]: color }))
  }, [])

  const resetAll = useCallback(() => {
    setEquipped(emptyEquipped())
    setColors({})
    setBackground(NO_BACKGROUND)
  }, [])

  return { equipped, colors, background, toggleItem, clearCategory, setColor, setBackground, resetAll }
}

// 사용자가 고르지 않았다면 팔레트 첫 색이 기본값이다.
export const colorOf = (colors, subPart) => colors[subPart.id] || subPart.defaultColor[0]
