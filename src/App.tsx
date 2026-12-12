import { useEffect, useMemo, useRef, useState } from 'react'
import { parseHTML } from './engine/html'
import { layout } from './engine/layout'
import { canvasMeasure, paint } from './engine/paint'
import { SAMPLES } from './samples/pages'

export default function App() {
  const [sampleIndex, setSampleIndex] = useState(0)
  const [html, setHtml] = useState(SAMPLES[0].html)
  const [width, setWidth] = useState(600)
  const [ms, setMs] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const measure = useMemo(() => canvasMeasure(), [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const t0 = performance.now()
    const result = layout(parseHTML(html), width, measure)
    const height = Math.max(200, Math.ceil(result.height))
    const dpr = window.devicePixelRatio || 1
    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    const ctx = canvas.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    paint(ctx, result.commands, width, height)
    setMs(performance.now() - t0)
  }, [html, width, measure])

  return (
    <div className="app">
      <header>
        <strong>Paintbox</strong>
        <select
          value={sampleIndex}
          onChange={(e) => {
            const i = Number(e.target.value)
            setSampleIndex(i)
            setHtml(SAMPLES[i].html)
          }}
        >
          {SAMPLES.map((s, i) => (
            <option key={s.name} value={i}>
              {s.name}
            </option>
          ))}
        </select>
        <label>
          Width {width}px
          <input type="range" min={240} max={900} value={width} onChange={(e) => setWidth(Number(e.target.value))} />
        </label>
        <span className="muted">Rendered in {ms.toFixed(1)} ms</span>
      </header>
      <div className="panes">
        <section className="pane source">
          <h4>HTML</h4>
          <textarea value={html} onChange={(e) => setHtml(e.target.value)} spellCheck={false} />
        </section>
        <section className="pane">
          <h4>Paintbox</h4>
          <div className="frame" style={{ width }}>
            <canvas ref={canvasRef} />
          </div>
        </section>
        <section className="pane">
          <h4>Real browser</h4>
          <div className="frame" style={{ width }}>
            <iframe title="reference" srcDoc={html} sandbox="" style={{ width, height: '100%' }} />
          </div>
        </section>
      </div>
    </div>
  )
}
