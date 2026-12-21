import { render, screen, fireEvent } from "@testing-library/react"
import App from "./App"
import parts from "./data/parts"
import subPartSvgs from "./data/subPartSvgs"
import { layerImage } from "./data/layerImages"

test("모든 파츠의 레이어 이미지와 색칠 SVG가 존재한다", () => {
  Object.entries(parts).forEach(([category, { items }]) => {
    items.forEach(item => {
      expect(() => layerImage(category, item.pointingIndex)).not.toThrow()
      ;(item.subParts || []).forEach(sp => expect(subPartSvgs[sp.targetSvg]).toBeDefined())
    })
  })
})

test("아이템을 누르면 입고, 다시 누르면 벗는다", () => {
  render(<App />)
  const canvas = screen.getByTestId("canvas")
  const before = canvas.querySelectorAll("img").length
  const first = parts.hairs.items[0]
  const tile = screen.getByRole("button", { name: new RegExp(`(^|\\s)${first.text}$`) })

  fireEvent.click(tile)
  expect(tile).toHaveAttribute("aria-pressed", "true")
  expect(canvas.querySelectorAll("img").length).toBe(before + 1)
  expect(screen.getByLabelText("색 바꾸기")).toBeInTheDocument()

  fireEvent.click(tile)
  expect(tile).toHaveAttribute("aria-pressed", "false")
  expect(canvas.querySelectorAll("img").length).toBe(before)
})

test("배경 탭에서 배경색을 고를 수 있다", () => {
  render(<App />)
  fireEvent.click(screen.getByRole("tab", { name: "배경" }))
  fireEvent.click(screen.getByRole("button", { name: "배경색 #000000" }))
  expect(screen.getByTestId("canvas")).toHaveStyle({ backgroundColor: "#000000" })
})

describe("프리셋", () => {
  beforeEach(() => localStorage.clear())

  test("지금 모습을 저장하고, 바꾼 뒤 다시 불러올 수 있다", () => {
    render(<App />)
    const first = parts.hairs.items[0]
    const tile = () => screen.getByRole("button", { name: new RegExp(`(^|\\s)${first.text}$`) })
    fireEvent.click(tile())

    fireEvent.click(screen.getByRole("tab", { name: /프리셋/ }))
    fireEvent.change(screen.getByLabelText("프리셋 이름"), { target: { value: "테스트" } })
    fireEvent.click(screen.getByRole("button", { name: "지금 모습 저장" }))
    expect(JSON.parse(localStorage.getItem("minkee.presets.v1"))[0].name).toBe("테스트")

    fireEvent.click(screen.getByRole("button", { name: "처음부터" }))
    fireEvent.click(screen.getByRole("button", { name: "테스트 불러오기" }))
    fireEvent.click(screen.getByRole("tab", { name: /머가리/ }))
    expect(tile()).toHaveAttribute("aria-pressed", "true")
  })

  test("없어진 아이템이 들어 있는 옛 프리셋도 화면을 깨뜨리지 않는다", () => {
    localStorage.setItem(
      "minkee.presets.v1",
      JSON.stringify([{ id: "1", name: "옛것", equipped: { hairs: [1, 9999], 없는카테고리: [1] }, background: { type: "이상함" } }])
    )
    render(<App />)
    fireEvent.click(screen.getByRole("tab", { name: /프리셋/ }))
    fireEvent.click(screen.getByRole("button", { name: "옛것 불러오기" }))
    fireEvent.click(screen.getByRole("tab", { name: /머가리/ }))
    expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(1)
  })
})

describe("말풍선 스티커와 글자", () => {
  beforeEach(() => localStorage.clear())
  const overlaysOnCanvas = () => screen.getByTestId("canvas").querySelectorAll("[data-overlay-id]")

  test("말풍선을 누를 때마다 스티커가 하나씩 붙고, 삭제할 수 있다", () => {
    render(<App />)
    fireEvent.click(screen.getByRole("tab", { name: /말풍선/ }))
    fireEvent.click(screen.getByRole("button", { name: "말풍선1 붙이기" }))
    fireEvent.click(screen.getByRole("button", { name: "말풍선1 붙이기" }))
    expect(overlaysOnCanvas()).toHaveLength(2)
    expect(screen.getByText("선택한 말풍선")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "좌우 뒤집기" }))
    fireEvent.click(screen.getAllByRole("button", { name: "삭제" })[0])
    expect(overlaysOnCanvas()).toHaveLength(1)
  })

  test("글자를 넣고 내용을 고칠 수 있다", () => {
    render(<App />)
    fireEvent.click(screen.getByRole("tab", { name: /말풍선/ }))
    fireEvent.change(screen.getByLabelText("넣을 글자"), { target: { value: "안녕" } })
    fireEvent.click(screen.getByRole("button", { name: "글자 추가" }))
    const canvas = screen.getByTestId("canvas")
    expect(canvas).toHaveTextContent("안녕")

    fireEvent.change(screen.getByLabelText("글자 내용"), { target: { value: "잘 가" } })
    expect(canvas).toHaveTextContent("잘 가")
  })

  test("스티커·글자도 프리셋에 저장되고, 옛 프리셋의 말풍선은 스티커로 바뀐다", () => {
    localStorage.setItem(
      "minkee.presets.v1",
      JSON.stringify([{ id: "1", name: "옛 말풍선", equipped: { balloon: [2] } }])
    )
    render(<App />)
    fireEvent.click(screen.getByRole("tab", { name: /프리셋/ }))
    fireEvent.click(screen.getByRole("button", { name: "옛 말풍선 불러오기" }))
    expect(overlaysOnCanvas()).toHaveLength(1)

    fireEvent.click(screen.getByRole("button", { name: "지금 모습 저장" }))
    const saved = JSON.parse(localStorage.getItem("minkee.presets.v1"))[0]
    expect(saved.overlays).toHaveLength(1)
    expect(saved.overlays[0]).toMatchObject({ type: "sticker", category: "balloon", index: 2 })
  })
})
