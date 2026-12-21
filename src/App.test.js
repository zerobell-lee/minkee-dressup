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
