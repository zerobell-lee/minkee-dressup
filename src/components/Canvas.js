import { forwardRef } from "react"
import { BEHIND_BODY, LAYER_ORDER, findItem } from "../data/parts"
import { bodyImage, layerImage } from "../data/layerImages"
import subPartSvgs from "../data/subPartSvgs"
import { colorOf } from "../hooks/useDressup"

const backgroundStyle = background => {
  if (background.type === "color") return { backgroundColor: background.value }
  if (background.type === "image") return { backgroundImage: `url(${background.value})` }
  return undefined
}

// 한 아이템 = 색칠 SVG(부위별) 아래 + 외곽선 PNG 위
const ItemLayers = ({ category, pointingIndex, colors }) => {
  const item = findItem(category, pointingIndex)
  return (
    <>
      {(item?.subParts || []).map(subPart => {
        const Svg = subPartSvgs[subPart.targetSvg]
        return Svg ? <Svg key={subPart.id} className="layer" fill={colorOf(colors, subPart)} /> : null
      })}
      <img className="layer" src={layerImage(category, pointingIndex)} alt="" draggable={false} />
    </>
  )
}

const Canvas = forwardRef(function Canvas({ equipped, colors, background }, ref) {
  const renderCategory = category =>
    equipped[category].map(index => (
      <ItemLayers key={`${category}-${index}`} category={category} pointingIndex={index} colors={colors} />
    ))

  return (
    <div className="canvas-frame">
      <div className="canvas" ref={ref} style={backgroundStyle(background)} data-testid={ref ? "canvas" : undefined}>
        {BEHIND_BODY.map(renderCategory)}
        <img className="layer" src={bodyImage} alt="민킈" draggable={false} />
        {LAYER_ORDER.filter(c => !BEHIND_BODY.includes(c)).map(renderCategory)}
      </div>
    </div>
  )
})

export default Canvas
