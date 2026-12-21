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
