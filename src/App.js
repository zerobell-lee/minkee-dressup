import { useCallback, useEffect, useRef, useState } from "react"
import * as htmlToImage from "html-to-image"
import parts, { STICKER_CATEGORIES } from "./data/parts"
import { duplicateOverlay, makeSticker, makeText } from "./data/overlays"
import useDressup from "./hooks/useDressup"
import usePresets from "./hooks/usePresets"
import Canvas from "./components/Canvas"
import ItemGrid from "./components/ItemGrid"
import ColorPanel from "./components/ColorPanel"
import BackgroundPanel from "./components/BackgroundPanel"
import ResultModal from "./components/ResultModal"
import PresetPanel from "./components/PresetPanel"
import StickerPanel from "./components/StickerPanel"

const BACKGROUND_TAB = "background"
const PRESET_TAB = "presets"
const STICKER_TAB = STICKER_CATEGORIES[0]
const TABS = [
  ...Object.keys(parts).map(key => ({ key, label: parts[key].label })),
  { key: BACKGROUND_TAB, label: "배경" },
  { key: PRESET_TAB, label: "프리셋" },
]

const nextFrame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
const isTyping = el => el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)

function App() {
  const canvasRef = useRef(null)
  const tabsRef = useRef(null)
  const dressup = useDressup()
  const { equipped, colors, background, overlays, toggleItem, clearCategory, setColor, setBackground } = dressup
  const { addOverlay, updateOverlay, removeOverlay, reorderOverlay, loadSnapshot, resetAll } = dressup
  const { presets, savePreset, deletePreset } = usePresets()
  const [activeTab, setActiveTab] = useState(TABS[0].key)
  const [selectedId, setSelectedId] = useState(null)
  const [focusText, setFocusText] = useState(false) // 새 글자를 넣으면 편집칸에 바로 커서
  const [result, setResult] = useState(null) // null | { image, error }

  const selected = overlays.find(o => o.id === selectedId) || null

  const selectOverlay = useCallback(id => {
    setSelectedId(id)
    setFocusText(false)
    if (id) setActiveTab(STICKER_TAB) // 캔버스에서 고르면 편집 도구가 있는 탭으로
  }, [])

  const removeAndDeselect = useCallback(
    id => {
      removeOverlay(id)
      setSelectedId(current => (current === id ? null : current))
    },
    [removeOverlay]
  )

  const addSticker = (category, index) => {
    const sticker = makeSticker(category, index, overlays)
    addOverlay(sticker)
    setSelectedId(sticker.id)
    setFocusText(false)
  }

  const addText = text => {
    const near = selected?.type === "sticker" ? selected : null
    const overlay = makeText(text, near)
    addOverlay(overlay)
    setSelectedId(overlay.id)
    setFocusText(true)
  }

  const duplicate = overlay => {
    const copy = duplicateOverlay(overlay)
    addOverlay(copy)
    setSelectedId(copy.id)
  }

  // 모바일 가로 스크롤 탭 줄에서 현재 탭이 화면 밖에 남지 않게(캔버스에서 골라 탭이 바뀔 때 포함).
  // 탭 줄만 가로로 움직이고 페이지 세로 스크롤은 건드리지 않는다.
  useEffect(() => {
    const bar = tabsRef.current
    const tab = bar?.querySelector(".tab.is-active")
    if (!bar || !tab) return
    // offsetLeft는 sticky 여부에 따라 기준이 달라지므로 화면 좌표로 계산한다
    const left = tab.getBoundingClientRect().left - bar.getBoundingClientRect().left + bar.scrollLeft
    if (left < bar.scrollLeft || left + tab.offsetWidth > bar.scrollLeft + bar.clientWidth) {
      bar.scrollTo?.({ left: left - 10, behavior: "smooth" })
    }
  }, [activeTab])

  // Delete/Backspace로 선택한 것 지우기, Esc로 선택 풀기 (글자 입력 중엔 무시)
  useEffect(() => {
    const onKey = e => {
      if (!selectedId || isTyping(document.activeElement)) return
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault()
        removeAndDeselect(selectedId)
      } else if (e.key === "Escape") {
        setSelectedId(null)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [selectedId, removeAndDeselect])

  const capture = async () => {
    // 선택 테두리·손잡이가 사진에 찍히지 않게 먼저 선택을 풀고 화면이 다시 그려지길 기다린다
    setSelectedId(null)
    setResult({ image: null, error: false })
    await nextFrame()
    try {
      // iOS 사파리는 첫 렌더에서 이미지가 빠지는 경우가 있어 여러 번 그린 뒤 마지막 결과를 쓴다.
      let dataUrl
      for (let i = 0; i < 3; i++) dataUrl = await htmlToImage.toPng(canvasRef.current, { pixelRatio: 1, skipFonts: true })
      setResult({ image: dataUrl, error: false })
    } catch (e) {
      setResult({ image: null, error: true })
    }
  }

  const closeResult = useCallback(() => setResult(null), [])

  const resetEverything = () => {
    resetAll()
    setSelectedId(null)
  }

  const loadPreset = preset => {
    loadSnapshot(preset)
    setSelectedId(null)
  }

  const equippedCount = Object.values(equipped).reduce((n, list) => n + list.length, 0)
  const isEmpty = equippedCount === 0 && overlays.length === 0 && background.type === "none"

  const tabCount = key => {
    if (key === STICKER_TAB) return overlays.length
    if (parts[key]) return equipped[key].length
    if (key === PRESET_TAB) return presets.length
    return 0
  }

  const renderPanel = () => {
    if (activeTab === BACKGROUND_TAB) return <BackgroundPanel background={background} onChange={setBackground} />
    if (activeTab === PRESET_TAB)
      return (
        <PresetPanel
          presets={presets}
          onSave={name => savePreset(name, { equipped, colors, background, overlays })}
          onLoad={loadPreset}
          onDelete={deletePreset}
        />
      )
    if (STICKER_CATEGORIES.includes(activeTab))
      return (
        <StickerPanel
          category={activeTab}
          items={parts[activeTab].items}
          selected={selected}
          focusText={focusText}
          onAddSticker={addSticker}
          onAddText={addText}
          onChange={updateOverlay}
          onReorder={reorderOverlay}
          onDuplicate={duplicate}
          onRemove={removeAndDeselect}
        />
      )
    return (
      <>
        <div className="panel-head">
          <span className="hint">눌러서 입고 벗기 · 여러 개 겹쳐 입기 가능</span>
          {equipped[activeTab].length > 0 && (
            <button type="button" className="btn btn-small" onClick={() => clearCategory(activeTab)}>
              모두 벗기
            </button>
          )}
        </div>
        <ColorPanel category={activeTab} equippedIndexes={equipped[activeTab]} colors={colors} onColor={setColor} />
        <ItemGrid
          category={activeTab}
          items={parts[activeTab].items}
          equippedIndexes={equipped[activeTab]}
          colors={colors}
          onToggle={index => toggleItem(activeTab, index)}
        />
      </>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>민킈 만들기</h1>
        <button type="button" className="btn btn-ghost" onClick={resetEverything} disabled={isEmpty}>
          처음부터
        </button>
      </header>

      <main className="workspace">
        <div className="stage">
          <Canvas
            ref={canvasRef}
            equipped={equipped}
            colors={colors}
            background={background}
            overlays={overlays}
            interactive
            selectedId={selectedId}
            onSelectOverlay={selectOverlay}
            onChangeOverlay={updateOverlay}
            onRemoveOverlay={removeAndDeselect}
          />
        </div>

        <div className="controls">
          <nav className="tabs" ref={tabsRef} role="tablist" aria-label="파츠 종류">
            {TABS.map(tab => {
              const count = tabCount(tab.key)
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  className={`tab${activeTab === tab.key ? " is-active" : ""}`}
                  onClick={() => setActiveTab(tab.key)}
                >
                  {tab.label}
                  {count > 0 && <span className="tab-count">{count}</span>}
                </button>
              )
            })}
          </nav>

          <div className="panel" role="tabpanel">
            {renderPanel()}
          </div>
        </div>
      </main>

      <div className="download-bar">
        <button type="button" className="btn btn-primary btn-block" onClick={capture}>
          이미지로 저장하기
        </button>
      </div>

      {result && <ResultModal image={result.image} error={result.error} onClose={closeResult} />}
    </div>
  )
}

export default App
