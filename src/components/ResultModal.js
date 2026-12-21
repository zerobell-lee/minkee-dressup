import { useEffect } from "react"

const ResultModal = ({ image, error, onClose }) => {
  useEffect(() => {
    const onKey = e => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="완성 이미지" onClick={e => e.stopPropagation()}>
        <button type="button" className="modal-close" aria-label="닫기" onClick={onClose}>×</button>
        {error && <p className="hint">이미지를 만들지 못했어요. 다시 시도해 주세요.</p>}
        {!error && !image && <div className="loader" aria-label="이미지 만드는 중" />}
        {image && (
          <>
            <img className="result-img" src={image} alt="완성된 민킈" />
            <p className="hint">휴대폰에서는 이미지를 길게 눌러 저장할 수 있어요.</p>
            <a className="btn btn-primary" href={image} download="minkee.png">PNG로 저장</a>
          </>
        )}
      </div>
    </div>
  )
}

export default ResultModal
