import { CANVAS_SIZE } from "../data/parts"
import { layerImage } from "../data/layerImages"

// 731px 전체 캔버스 PNG에서 그림 영역(crop)만 잘라 보여 준다.
// 부모 요소의 크기를 그대로 채우므로, 부모는 crop의 가로세로 비율을 가져야 한다.
const StickerImage = ({ category, item }) => {
  const [x, y, w, h] = item.crop
  return (
    <span className="sticker-image">
      <img
        src={layerImage(category, item.pointingIndex)}
        alt=""
        draggable={false}
        style={{
          width: `${(CANVAS_SIZE / w) * 100}%`,
          left: `${(-x / w) * 100}%`,
          top: `${(-y / h) * 100}%`,
        }}
      />
    </span>
  )
}

export const cropAspect = item => `${item.crop[2]} / ${item.crop[3]}`

export default StickerImage
