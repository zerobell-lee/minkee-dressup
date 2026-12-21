import { useCallback, useRef, useState } from "react"
import * as htmlToImage from "html-to-image"
import parts from "./data/parts"
import useDressup from "./hooks/useDressup"
import usePresets from "./hooks/usePresets"
import Canvas from "./components/Canvas"
import ItemGrid from "./components/ItemGrid"
import ColorPanel from "./components/ColorPanel"
import BackgroundPanel from "./components/BackgroundPanel"
import ResultModal from "./components/ResultModal"
import PresetPanel from "./components/PresetPanel"

const BACKGROUND_TAB = "background"
const PRESET_TAB = "presets"
const TABS = [
  ...Object.keys(parts).map(key => ({ key, label: parts[key].label })),
  { key: BACKGROUND_TAB, label: "배경" },
  { key: PRESET_TAB, label: "프리셋" },
]

function App() {
  const canvasRef = useRef(null)
  const { equipped, colors, background, toggleItem, clearCategory, setColor, setBackground, loadSnapshot, resetAll } = useDressup()
  const { presets, savePreset, deletePreset } = usePresets()
  const [activeTab, setActiveTab] = useState(TABS[0].key)
  const [result, setResult] = useState(null) // null | { image, error }

  const capture = async () => {
    setResult({ image: null, error: false })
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

  const equippedCount = Object.values(equipped).reduce((n, list) => n + list.length, 0)
  const isPartsTab = Boolean(parts[activeTab])

  return (
    <div className="app">
      <header className="app-header">
        <h1>민킈 만들기</h1>
        <button type="button" className="btn btn-ghost" onClick={resetAll} disabled={equippedCount === 0 && background.type === "none"}>
          처음부터
        </button>
      </header>

      <main className="workspace">
        <div className="stage">
          <Canvas ref={canvasRef} equipped={equipped} colors={colors} background={background} />
        </div>

        <div className="controls">
          <nav className="tabs" role="tablist" aria-label="파츠 종류">
            {TABS.map(tab => {
              const count = parts[tab.key] ? equipped[tab.key].length : tab.key === PRESET_TAB ? presets.length : 0
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  className={`tab${activeTab === tab.key ? " is-active" : ""}`}
                  onClick={e => {
                    setActiveTab(tab.key)
                    // 모바일 가로 스크롤 탭 줄에서 고른 탭이 화면 밖에 남지 않게
                    e.currentTarget.scrollIntoView?.({ block: "nearest", inline: "nearest" })
                  }}
                >
                  {tab.label}
                  {count > 0 && <span className="tab-count">{count}</span>}
                </button>
              )
            })}
          </nav>

          <div className="panel" role="tabpanel">
            {isPartsTab ? (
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
            ) : activeTab === BACKGROUND_TAB ? (
              <BackgroundPanel background={background} onChange={setBackground} />
            ) : (
              <PresetPanel
                presets={presets}
                onSave={name => savePreset(name, { equipped, colors, background })}
                onLoad={loadSnapshot}
                onDelete={deletePreset}
              />
            )}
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
