import { useState } from "react"
import Canvas from "./Canvas"
import { sanitizeSnapshot } from "../hooks/useDressup"

const PresetPanel = ({ presets, onSave, onLoad, onDelete }) => {
  const [name, setName] = useState("")
  const [message, setMessage] = useState(null)

  const handleSave = e => {
    e.preventDefault()
    const trimmed = name.trim() || `민킈 ${presets.length + 1}`
    if (onSave(trimmed)) {
      setName("")
      setMessage(`"${trimmed}" 저장했어요.`)
    } else {
      setMessage("저장 공간이 부족해요. 사진 배경을 빼거나 안 쓰는 프리셋을 지워 주세요.")
    }
  }

  const handleDelete = preset => {
    if (window.confirm(`"${preset.name}" 프리셋을 지울까요?`)) onDelete(preset.id)
  }

  return (
    <section className="preset-panel">
      <form className="preset-form" onSubmit={handleSave}>
        <input
          className="text-input"
          value={name}
          maxLength={30}
          placeholder="프리셋 이름 (비우면 자동)"
          aria-label="프리셋 이름"
          onChange={e => setName(e.target.value)}
        />
        <button type="submit" className="btn btn-accent">지금 모습 저장</button>
      </form>
      {message && <p className="hint" role="status">{message}</p>}

      {presets.length === 0 ? (
        <p className="hint preset-empty">아직 저장한 프리셋이 없어요. 이 브라우저에만 저장돼요.</p>
      ) : (
        <ul className="preset-list">
          {presets.map(preset => (
            <li key={preset.id} className="preset-card">
              <button type="button" className="preset-load" onClick={() => onLoad(preset)} aria-label={`${preset.name} 불러오기`}>
                <span className="preset-thumb">
                  <Canvas {...sanitizeSnapshot(preset)} />
                </span>
                <span className="preset-name">{preset.name}</span>
              </button>
              <button type="button" className="preset-delete" aria-label={`${preset.name} 삭제`} onClick={() => handleDelete(preset)}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default PresetPanel
