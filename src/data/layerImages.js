// 파츠 이미지는 src/assets/img/{category}/{category}{pointingIndex}.png 규칙을 따른다.
// 템플릿 require라 webpack이 폴더 전체를 묶어 주고, Jest에서도 그대로 동작한다.
const unwrap = (mod) => (mod && mod.default ? mod.default : mod)

export const layerImage = (category, pointingIndex) =>
  unwrap(require(`../assets/img/${category}/${category}${pointingIndex}.png`))

export const bodyImage = unwrap(require("../assets/img/body.png"))
