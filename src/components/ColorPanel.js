import { findItem } from "../data/parts"
import { colorOf } from "../hooks/useDressup"

// 현재 카테고리에서 장착 중이고 색을 바꿀 수 있는 아이템만 보여 준다.
const ColorPanel = ({ category, equippedIndexes, colors, onColor }) => {
  const colorable = equippedIndexes
    .map(index => findItem(category, index))
    .filter(item => item?.subParts?.length)

  if (colorable.length === 0) return null

  return (
    <section className="color-panel" aria-label="색 바꾸기">
      {colorable.map(item => (
        <div key={item.id} className="color-item">
          {item.subParts.map((subPart, i) => {
            const current = colorOf(colors, subPart)
            return (
              <div key={subPart.id} className="color-row">
                <span className="color-label">
                  {item.text}
                  {item.subParts.length > 1 && <small> · 부위 {i + 1}</small>}
                </span>
                <div className="swatches">
                  {subPart.defaultColor.map(c => (
                    <button
                      key={c}
                      type="button"
                      className={`swatch${current.toLowerCase() === c.toLowerCase() ? " is-on" : ""}`}
                      style={{ backgroundColor: c }}
                      aria-label={`색 ${c}`}
                      onClick={() => onColor(subPart.id, c)}
                    />
                  ))}
                  <label className="swatch swatch-custom" title="직접 고르기">
                    <input type="color" value={current} onChange={e => onColor(subPart.id, e.target.value)} />
                  </label>
                </div>
              </div>
            )
          })}
        </div>
      ))}
    </section>
  )
}

export default ColorPanel
