import { useCallback, useState } from "react"

const STORAGE_KEY = "minkee.presets.v1"

const readStorage = () => {
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

// 이 브라우저의 localStorage에만 저장한다(기기·브라우저 간 공유 안 됨).
// 사진 배경은 data URL이라 용량이 커서 저장 한도(보통 5MB)를 넘을 수 있다 → 실패를 돌려준다.
export default function usePresets() {
  const [presets, setPresets] = useState(readStorage)

  const persist = useCallback(next => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setPresets(next)
      return true
    } catch {
      return false
    }
  }, [])

  const savePreset = useCallback(
    (name, snapshot) => {
      const preset = { id: `${Date.now()}`, name, savedAt: new Date().toISOString(), ...snapshot }
      return persist([preset, ...presets])
    },
    [persist, presets]
  )

  const deletePreset = useCallback(id => persist(presets.filter(p => p.id !== id)), [persist, presets])

  return { presets, savePreset, deletePreset }
}
