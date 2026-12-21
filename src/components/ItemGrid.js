import { bodyImage, layerImage } from "../data/layerImages"
import subPartSvgs from "../data/subPartSvgs"
import { colorOf } from "../hooks/useDressup"

// 썸네일은 실제 레이어 이미지를 흐린 몸 위에 겹쳐서, 입었을 때 위치가 바로 보이게 한다.
const ItemGrid = ({ category, items, equippedIndexes, colors, onToggle }) => (
  <ul className="item-grid">
    {items.map(item => {
      const isOn = equippedIndexes.includes(item.pointingIndex)
      return (
        <li key={item.id}>
          <button
            type="button"
            className={`item-tile${isOn ? " is-on" : ""}`}
            aria-pressed={isOn}
            onClick={() => onToggle(item.pointingIndex)}
          >
            <span className="item-thumb">
              <img src={bodyImage} alt="" className="thumb-body" loading="lazy" />
              {(item.subParts || []).map(sp => {
                const Svg = subPartSvgs[sp.targetSvg]
                return Svg ? <Svg key={sp.id} className="thumb-svg" fill={colorOf(colors, sp)} /> : null
              })}
              <img src={layerImage(category, item.pointingIndex)} alt="" loading="lazy" />
              {item.subParts && <span className="item-badge" title="색 변경 가능">🎨</span>}
            </span>
            <span className="item-name">{item.text}</span>
          </button>
        </li>
      )
    })}
  </ul>
)

export default ItemGrid
