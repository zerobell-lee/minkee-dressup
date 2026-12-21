import parts, { CANVAS_SIZE, STICKER_CATEGORIES, findItem } from "./parts"

// 오버레이 = 캔버스 맨 위에 자유롭게 놓는 스티커·글자.
// 좌표는 모두 캔버스 대비 비율(0~1)이라 화면 크기·프리셋 미리보기·저장 이미지에서 똑같이 보인다.
//   sticker: { id, type: "sticker", category, index, x, y, scale, rotation, flip }
//   text:    { id, type: "text", text, color, x, y, scale, rotation }
// x, y는 오브젝트 중심. scale 1 = 스티커는 원본 크기, 글자는 TEXT_BASE_CQW 크기.

export const TEXT_BASE_CQW = 5 // 캔버스 폭의 5%
export const MIN_SCALE = 0.2
export const MAX_SCALE = 6
export const TEXT_COLORS = ["#23263a", "#ffffff", "#e85a5a", "#1e5ee4", "#2f9e44", "#f59f00"]
export const MAX_TEXT_LENGTH = 80

let seq = 0
const newId = () => `${Date.now().toString(36)}-${(seq++).toString(36)}`

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const isNum = v => typeof v === "number" && Number.isFinite(v)

export const stickerItem = overlay => findItem(overlay.category, overlay.index)

// 원래 그림이 있던 자리(그림 영역의 중심)
export const cropCenter = item => {
  const [x, y, w, h] = item.crop
  return { x: (x + w / 2) / CANVAS_SIZE, y: (y + h / 2) / CANVAS_SIZE }
}

export const makeSticker = (category, index, existing = []) => {
  const item = findItem(category, index)
  const center = cropCenter(item)
  // 같은 스티커를 또 붙이면 겹쳐서 안 보이므로 조금씩 비켜 놓는다
  const same = existing.filter(o => o.type === "sticker" && o.category === category && o.index === index).length
  const shift = (same % 6) * 0.04
  return {
    id: newId(),
    type: "sticker",
    category,
    index,
    x: clamp(center.x + shift, 0.05, 0.95),
    y: clamp(center.y + shift, 0.05, 0.95),
    scale: 1,
    rotation: 0,
    flip: false,
  }
}

// near: 선택돼 있던 말풍선. 있으면 그 한가운데에 글자를 놓는다.
export const makeText = (text, near) => ({
  id: newId(),
  type: "text",
  text: text.slice(0, MAX_TEXT_LENGTH),
  color: TEXT_COLORS[0],
  x: near ? near.x : 0.5,
  y: near ? near.y : 0.2,
  scale: 1,
  rotation: 0,
})

export const duplicateOverlay = overlay => ({
  ...overlay,
  id: newId(),
  x: clamp(overlay.x + 0.04, 0, 1),
  y: clamp(overlay.y + 0.04, 0, 1),
})

// 저장된 데이터 검증. 없는 스티커·깨진 값은 버린다.
export const sanitizeOverlays = list => {
  if (!Array.isArray(list)) return []
  return list.flatMap(o => {
    if (!o || !isNum(o.x) || !isNum(o.y)) return []
    const base = {
      id: typeof o.id === "string" ? o.id : newId(),
      x: clamp(o.x, 0, 1),
      y: clamp(o.y, 0, 1),
      scale: isNum(o.scale) ? clamp(o.scale, MIN_SCALE, MAX_SCALE) : 1,
      rotation: isNum(o.rotation) ? o.rotation % 360 : 0,
    }
    if (o.type === "sticker" && STICKER_CATEGORIES.includes(o.category) && findItem(o.category, o.index)) {
      return [{ ...base, type: "sticker", category: o.category, index: o.index, flip: Boolean(o.flip) }]
    }
    if (o.type === "text" && typeof o.text === "string") {
      const color = typeof o.color === "string" && /^#[0-9a-f]{6}$/i.test(o.color) ? o.color : TEXT_COLORS[0]
      return [{ ...base, type: "text", text: o.text.slice(0, MAX_TEXT_LENGTH), color }]
    }
    return []
  })
}

// 스티커 기능 이전 프리셋: 말풍선이 equipped.balloon 에 "입혀져" 있었다 → 원래 자리의 스티커로 바꾼다.
export const migrateLegacyStickers = equipped =>
  STICKER_CATEGORIES.flatMap(category => {
    const saved = equipped?.[category]
    if (!Array.isArray(saved)) return []
    return saved
      .filter(index => parts[category].items.some(item => item.pointingIndex === index))
      .map(index => makeSticker(category, index))
  })
