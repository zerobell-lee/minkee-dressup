import { useCallback, useState } from "react"
import parts from "../data/parts"

const emptyEquipped = () =>
  Object.fromEntries(Object.keys(parts).map(category => [category, []]))

export const NO_BACKGROUND = { type: "none", value: null }

// 저장된 프리셋을 현재 데이터 기준으로 정리한다.
// 저장 뒤 parts.js에서 빠진 아이템, 중복, 깨진 값은 버린다(없는 PNG를 require하면 화면이 죽는다).
export const sanitizeSnapshot = snapshot => {
  const equipped = emptyEquipped()
  Object.keys(equipped).forEach(category => {
    const saved = snapshot?.equipped?.[category]
    if (!Array.isArray(saved)) return
    const valid = new Set(parts[category].items.map(item => item.pointingIndex))
    equipped[category] = saved.filter((index, i) => valid.has(index) && saved.indexOf(index) === i)
  })
  const colors = snapshot?.colors && typeof snapshot.colors === "object" ? snapshot.colors : {}
  const bg = snapshot?.background
  const background =
    bg && (bg.type === "color" || bg.type === "image") && typeof bg.value === "string" ? bg : NO_BACKGROUND
  return { equipped, colors, background }
}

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

  const loadSnapshot = useCallback(snapshot => {
    const clean = sanitizeSnapshot(snapshot)
    setEquipped(clean.equipped)
    setColors(clean.colors)
    setBackground(clean.background)
  }, [])

  const resetAll = useCallback(() => {
    setEquipped(emptyEquipped())
    setColors({})
    setBackground(NO_BACKGROUND)
  }, [])

  return { equipped, colors, background, toggleItem, clearCategory, setColor, setBackground, loadSnapshot, resetAll }
}

// 사용자가 고르지 않았다면 팔레트 첫 색이 기본값이다.
export const colorOf = (colors, subPart) => colors[subPart.id] || subPart.defaultColor[0]
