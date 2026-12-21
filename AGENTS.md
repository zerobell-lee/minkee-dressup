# AGENTS.md

민킈 만들기: 캐릭터(민킈)에 머리·옷·무기 등을 겹쳐 입히고 PNG로 저장하는 정적 웹앱.
Create React App(react-scripts 5) + Sass, Netlify에서 `npm run build` → `build/` 배포.

## 명령어

| 목적 | 명령 |
| --- | --- |
| 개발 서버 | `npm start` |
| 테스트(1회) | `CI=true npm test -- --watchAll=false` |
| 배포 빌드 | `npm run build` |

- Netlify 빌드 환경은 **Node 18**이다. Node 18에서 안 도는 패키지(네이티브 빌드가 필요한 `node-sass` 등)를 넣지 말 것.
- `.env`의 `IMAGE_INLINE_SIZE_LIMIT=0`은 파츠 PNG가 JS 번들에 base64로 들어가는 것을 막는다(없으면 번들이 약 4배). 지우지 말 것.

## 구조

```
src/
  App.js                 화면 조립, 탭 상태, 이미지 캡처(html-to-image)
  hooks/useDressup.js    장착 상태·부위별 색·배경 상태, 프리셋 검증(sanitizeSnapshot)
  hooks/usePresets.js    프리셋 목록을 localStorage(minkee.presets.v1)에 저장
  data/parts.js          카테고리·아이템 정의, 레이어 순서(LAYER_ORDER, BEHIND_BODY)
  data/layerImages.js    (카테고리, 번호) → PNG 경로
  data/subPartSvgs.js    색칠 가능한 SVG 컴포넌트 맵
  components/            Canvas, ItemGrid, ColorPanel, BackgroundPanel, PresetPanel, ResultModal
  styles/app.scss        전체 스타일(디자인 토큰은 파일 맨 위 변수)
  assets/img/{category}/ 파츠 이미지
```

## 렌더링 규칙

- 모든 파츠 이미지는 731×731 크기의 투명 PNG이고, 같은 좌표계에서 그대로 겹친다.
- 이미지 파일명은 반드시 `assets/img/{category}/{category}{pointingIndex}.png`. 코드가 이 규칙으로 찾는다.
- 쌓는 순서: `accessoriesB`(몸 뒤) → 몸(`body.png`) → `LAYER_ORDER`의 나머지 순서. 같은 카테고리 안에서는 장착한 순서.
- 색칠 가능한 아이템: 색이 칠해지는 SVG(`{category}{n}-1.svg`, `-2.svg`…)를 먼저 깔고 외곽선 PNG를 그 위에 올린다. SVG는 `fill`로 색을 받는다.
- 캡처는 `.canvas` 요소만 찍는다. 체크무늬는 바깥 `.canvas-frame`에 있어 저장 이미지에는 안 들어간다.
- iOS 사파리 대응으로 `toPng`를 3번 호출해 마지막 결과를 쓴다. 이유 없이 줄이지 말 것.

## 프리셋

- 형식: `{ id, name, savedAt, equipped: { 카테고리: [pointingIndex...] }, colors: { subPartId: "#hex" }, background }`.
- 이 브라우저에만 저장된다. 사진 배경은 data URL이라 용량 한도(보통 5MB)에 걸릴 수 있고, 실패하면 화면에 안내한다.
- 불러올 때와 목록 미리보기에서 `sanitizeSnapshot`으로 현재 parts.js에 없는 아이템을 버린다. **기존 아이템의 `pointingIndex`나 subPart `id`를 바꾸면 이미 저장된 프리셋이 다른 옷을 입게 되므로 바꾸지 말고 새 번호를 붙일 것.** 형식을 바꿔야 하면 저장 키 버전을 올린다.

## 새 파츠 추가 방법

1. PNG를 `src/assets/img/{category}/{category}{다음번호}.png`로 넣는다.
2. `src/data/parts.js`의 해당 배열에 `{ id, text, category, pointingIndex }`를 추가한다. `id`는 전체에서 유일해야 한다.
3. 색칠이 필요하면:
   - SVG를 `{category}{번호}-1.svg`로 넣고 `src/data/subPartSvgs.js`에 `import { ReactComponent as X }`와 맵 항목을 추가한다.
   - 아이템에 `subParts: [{ id: "유일한id", targetSvg: "맵의 키", defaultColor: ["#첫색=기본값", ...] }]`를 넣는다.
4. 새 카테고리라면 `parts` 객체와 `LAYER_ORDER`에 둘 다 추가한다.
5. `CI=true npm test -- --watchAll=false` — 모든 아이템의 PNG·SVG 존재를 검사하는 테스트가 있다.

`colorable` 필드는 옛 데이터에 남아 있지만 코드는 쓰지 않는다. 색칠 가능 여부는 `subParts` 유무로 판단한다.

## 작업 규칙

- 화면에 보이는 문구는 한국어.
- 아이템 이름(`text`)과 카테고리 이름은 원작자의 표현이므로 임의로 바꾸지 않는다.
- UI 변경 후에는 모바일(390px)과 데스크톱(1280px) 두 폭에서 실제로 확인한다. 모바일은 캐릭터와 탭이 화면 위에 고정되는 구조다.
