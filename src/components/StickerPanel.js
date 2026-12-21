import { useEffect, useRef, useState } from "react"
import { MAX_TEXT_LENGTH, TEXT_COLORS } from "../data/overlays"
import StickerImage, { cropAspect } from "./StickerImage"

// 선택한 오버레이를 고치는 부분
const SelectionEditor = ({ overlay, focusText, onChange, onReorder, onDuplicate, onRemove }) => {
  const textRef = useRef(null)

  useEffect(() => {
    if (focusText && overlay.type === "text") textRef.current?.focus()
  }, [focusText, overlay.id, overlay.type])

  return (
    <div className="selection-editor">
      <div className="editor-title">{overlay.type === "text" ? "선택한 글자" : "선택한 말풍선"}</div>

      {overlay.type === "text" && (
        <>
          <textarea
            ref={textRef}
            className="text-input text-area"
            rows={2}
            maxLength={MAX_TEXT_LENGTH}
            value={overlay.text}
            aria-label="글자 내용"
            onChange={e => onChange(overlay.id, { text: e.target.value })}
          />
          <div className="swatches">
            {TEXT_COLORS.map(c => (
              <button
                key={c}
                type="button"
                className={`swatch${overlay.color === c ? " is-on" : ""}`}
                style={{ backgroundColor: c }}
                aria-label={`글자색 ${c}`}
                onClick={() => onChange(overlay.id, { color: c })}
              />
            ))}
            <label className="swatch swatch-custom" title="직접 고르기">
              <input type="color" value={overlay.color} onChange={e => onChange(overlay.id, { color: e.target.value })} />
            </label>
          </div>
        </>
      )}

      <div className="editor-actions">
        {overlay.type === "sticker" && (
          <button type="button" className="btn btn-small" onClick={() => onChange(overlay.id, { flip: !overlay.flip })}>
            좌우 뒤집기
          </button>
        )}
        <button type="button" className="btn btn-small" onClick={() => onChange(overlay.id, { rotation: 0, scale: 1 })}>
          크기·각도 원래대로
        </button>
        <button type="button" className="btn btn-small" onClick={() => onReorder(overlay.id, "front")}>
          맨 앞으로
        </button>
        <button type="button" className="btn btn-small" onClick={() => onReorder(overlay.id, "back")}>
          맨 뒤로
        </button>
        <button type="button" className="btn btn-small" onClick={() => onDuplicate(overlay)}>
          복제
        </button>
        <button type="button" className="btn btn-small btn-danger" onClick={() => onRemove(overlay.id)}>
          삭제
        </button>
      </div>
    </div>
  )
}

const StickerPanel = ({ category, items, selected, focusText, onAddSticker, onAddText, ...editorProps }) => {
  const [draft, setDraft] = useState("")

  const submitText = e => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    onAddText(text)
    setDraft("")
  }

  return (
    <section className="sticker-panel">
      <p className="hint">캔버스에서 끌어서 옮기고, 모서리 ⤡ 손잡이로 크기와 각도를 바꿔요.</p>

      {selected && <SelectionEditor overlay={selected} focusText={focusText} {...editorProps} />}

      <div>
        <div className="editor-title">글자 넣기</div>
        <form className="preset-form" onSubmit={submitText}>
          <input
            className="text-input"
            value={draft}
            maxLength={MAX_TEXT_LENGTH}
            placeholder={selected?.type === "sticker" ? "선택한 말풍선 안에 넣을 말" : "넣을 말"}
            aria-label="넣을 글자"
            onChange={e => setDraft(e.target.value)}
          />
          <button type="submit" className="btn btn-accent" disabled={!draft.trim()}>
            글자 추가
          </button>
        </form>
      </div>

      <div>
        <div className="editor-title">말풍선 붙이기</div>
        <ul className="item-grid">
          {items.map(item => (
            <li key={item.id}>
              <button
                type="button"
                className="item-tile"
                aria-label={`${item.text} 붙이기`}
                onClick={() => onAddSticker(category, item.pointingIndex)}
              >
                <span className="item-thumb sticker-thumb">
                  <span className="sticker-thumb-inner" style={{ aspectRatio: cropAspect(item) }}>
                    <StickerImage category={category} item={item} />
                  </span>
                </span>
                <span className="item-name">{item.text}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default StickerPanel
