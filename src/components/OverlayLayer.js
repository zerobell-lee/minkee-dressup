import { useRef } from "react"
import { CANVAS_SIZE } from "../data/parts"
import { MAX_SCALE, MIN_SCALE, TEXT_BASE_CQW, stickerItem } from "../data/overlays"
import StickerImage, { cropAspect } from "./StickerImage"

const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const SNAP_DEG = 4 // 0·90·180·270도 근처에서는 딱 맞춰 준다

const overlayStyle = overlay => {
  const style = {
    left: `${overlay.x * 100}%`,
    top: `${overlay.y * 100}%`,
    transform: `translate(-50%, -50%) rotate(${overlay.rotation}deg)`,
  }
  if (overlay.type === "sticker") {
    const item = stickerItem(overlay)
    style.width = `${(item.crop[2] / CANVAS_SIZE) * 100 * overlay.scale}%`
    style.aspectRatio = cropAspect(item)
  } else {
    // cqw = 캔버스 폭 기준. 캔버스 크기가 달라도(미리보기·모바일) 같은 비율로 보인다.
    style.fontSize = `${TEXT_BASE_CQW * overlay.scale}cqw`
    style.color = overlay.color
  }
  return style
}

const Overlay = ({ overlay, selected, interactive, onSelect, onChange, onRemove }) => {
  const drag = useRef(null)

  // mode: "move"(본체를 끌기) | "transform"(모서리 손잡이: 중심과의 거리 → 크기, 각도 → 회전)
  const begin = (e, mode) => {
    if (!interactive || e.button > 0) return
    e.stopPropagation()
    onSelect(overlay.id)
    const canvas = e.currentTarget.closest(".canvas").getBoundingClientRect()
    const cx = canvas.left + overlay.x * canvas.width
    const cy = canvas.top + overlay.y * canvas.height
    drag.current = {
      mode,
      canvas,
      startX: e.clientX,
      startY: e.clientY,
      x: overlay.x,
      y: overlay.y,
      cx,
      cy,
      dist: Math.max(Math.hypot(e.clientX - cx, e.clientY - cy), 1),
      angle: Math.atan2(e.clientY - cy, e.clientX - cx),
      scale: overlay.scale,
      rotation: overlay.rotation,
    }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const move = e => {
    const d = drag.current
    if (!d) return
    if (d.mode === "move") {
      onChange(overlay.id, {
        x: clamp(d.x + (e.clientX - d.startX) / d.canvas.width, 0, 1),
        y: clamp(d.y + (e.clientY - d.startY) / d.canvas.height, 0, 1),
      })
      return
    }
    const dist = Math.hypot(e.clientX - d.cx, e.clientY - d.cy)
    const angle = Math.atan2(e.clientY - d.cy, e.clientX - d.cx)
    let rotation = d.rotation + ((angle - d.angle) * 180) / Math.PI
    const snapped = Math.round(rotation / 90) * 90
    if (Math.abs(rotation - snapped) < SNAP_DEG) rotation = snapped
    onChange(overlay.id, { scale: clamp((d.scale * dist) / d.dist, MIN_SCALE, MAX_SCALE), rotation })
  }

  const end = () => {
    drag.current = null
  }

  const pointer = mode => ({
    onPointerDown: e => begin(e, mode),
    onPointerMove: move,
    onPointerUp: end,
    onPointerCancel: end,
  })

  return (
    <div
      className={`overlay overlay-${overlay.type}${selected ? " is-selected" : ""}${interactive ? " is-interactive" : ""}`}
      style={overlayStyle(overlay)}
      data-overlay-id={overlay.id}
      {...pointer("move")}
    >
      {overlay.type === "sticker" ? (
        <span className="overlay-flip" style={overlay.flip ? { transform: "scaleX(-1)" } : undefined}>
          <StickerImage category={overlay.category} item={stickerItem(overlay)} />
        </span>
      ) : (
        <span className="overlay-text-body">{overlay.text || " "}</span>
      )}
      {selected && interactive && (
        <>
          <button
            type="button"
            className="overlay-btn overlay-remove"
            aria-label="삭제"
            onPointerDown={e => e.stopPropagation()}
            onClick={() => onRemove(overlay.id)}
          >
            ×
          </button>
          <span className="overlay-btn overlay-handle" aria-label="크기·회전 손잡이" {...pointer("transform")}>
            ⤡
          </span>
        </>
      )}
    </div>
  )
}

const OverlayLayer = ({ overlays = [], selectedId, interactive = false, onSelect, onChange, onRemove }) => (
  <>
    {overlays.map(overlay => (
      <Overlay
        key={overlay.id}
        overlay={overlay}
        selected={overlay.id === selectedId}
        interactive={interactive}
        onSelect={onSelect}
        onChange={onChange}
        onRemove={onRemove}
      />
    ))}
  </>
)

export default OverlayLayer
