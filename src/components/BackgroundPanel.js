import { useRef } from "react"
import { NO_BACKGROUND } from "../hooks/useDressup"

const PRESETS = ["#ffffff", "#fde2e4", "#fff1c1", "#d8f3dc", "#cfe8ff", "#e4d9ff", "#2b2d42", "#000000"]

const BackgroundPanel = ({ background, onChange }) => {
  const fileInput = useRef(null)

  const handleFile = e => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => onChange({ type: "image", value: reader.result })
    reader.readAsDataURL(file)
    e.target.value = "" // 같은 파일을 다시 골라도 반영되게
  }

  const currentColor = background.type === "color" ? background.value : "#ffffff"

  return (
    <section className="bg-panel">
      <div className="swatches">
        <button
          type="button"
          className={`swatch swatch-none${background.type === "none" ? " is-on" : ""}`}
          aria-label="배경 없음(투명)"
          title="투명"
          onClick={() => onChange(NO_BACKGROUND)}
        />
        {PRESETS.map(c => (
          <button
            key={c}
            type="button"
            className={`swatch${background.type === "color" && background.value === c ? " is-on" : ""}`}
            style={{ backgroundColor: c }}
            aria-label={`배경색 ${c}`}
            onClick={() => onChange({ type: "color", value: c })}
          />
        ))}
        <label className="swatch swatch-custom" title="직접 고르기">
          <input type="color" value={currentColor} onChange={e => onChange({ type: "color", value: e.target.value })} />
        </label>
      </div>
      <div className="bg-actions">
        <button type="button" className="btn" onClick={() => fileInput.current.click()}>
          사진으로 배경 넣기
        </button>
        <input ref={fileInput} type="file" accept="image/*" hidden onChange={handleFile} />
        {background.type === "image" && <span className="hint">사진 배경 적용 중</span>}
      </div>
    </section>
  )
}

export default BackgroundPanel
