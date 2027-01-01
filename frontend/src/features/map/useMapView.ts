import { useCallback, useEffect, useRef, useState } from 'react'
import type { MouseEvent, PointerEvent } from 'react'
import detail from './detail-layout.json'
import layout from './map-layout.json'

const { width: MAP_WIDTH, height: MAP_HEIGHT } = layout.map
const DRAG_START = 5 // 이만큼(px) 움직여야 클릭이 아니라 끌기로 봐요
const WHEEL_PAUSE = 200 // 휠이 이만큼(ms) 멈추면 새로 굴린 것으로 봐요

// zoom: 배율(1이면 지도 전체), x와 y: 화면 왼쪽 위에 보이는 지도 좌표
type View = { zoom: number; x: number; y: number }

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

// 지도 바깥이 보이지 않게 막아요
function keepInside({ zoom, x, y }: View): View {
  return {
    zoom,
    x: clamp(x, 0, MAP_WIDTH - MAP_WIDTH / zoom),
    y: clamp(y, 0, MAP_HEIGHT - MAP_HEIGHT / zoom),
  }
}

export function useMapView() {
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null)
  const wheel = useRef<{ time: number; isScroll: boolean }>({ time: 0, isScroll: false })
  const zoomRef = useRef(1) // 휠을 굴리는 순간의 배율을 알려고 따로 적어 둬요
  const [view, setView] = useState<View>({ zoom: 1, x: 0, y: 0 })

  useEffect(() => {
    zoomRef.current = view.zoom
  }, [view.zoom])

  // px, py: 확대의 중심. 지도 상자의 왼쪽 위가 0, 오른쪽 아래가 1이에요.
  const zoomAt = useCallback((factor: number, px: number, py: number) => {
    setView((v) => {
      const zoom = clamp(v.zoom * factor, 1, detail.maxZoom)
      return keepInside({
        zoom,
        x: v.x + px * (MAP_WIDTH / v.zoom - MAP_WIDTH / zoom),
        y: v.y + py * (MAP_HEIGHT / v.zoom - MAP_HEIGHT / zoom),
      })
    })
  }, [])

  // 마우스 휠. 지도 전체가 보일 때 아래로 굴리면 페이지를 내리고, 나머지는 지도를 확대하거나 축소해요.
  // 확대할 때 페이지가 같이 움직이지 않게 막으려면 직접 등록해야 해요.
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return

    // 이번 휠로 페이지를 움직일지 정해요
    function shouldScroll(e: WheelEvent) {
      if (e.ctrlKey) return false // 터치패드 두 손가락 확대
      if (zoomRef.current > 1) return false
      return e.deltaY > 0 || window.scrollY > 0 // 위로 굴리면 내려온 만큼 먼저 올라가요
    }

    function handleWheel(e: WheelEvent) {
      // 한 번에 죽 굴리는 동안에는 처음 정한 대로 해요. 축소하다가 갑자기 페이지가 내려가지 않아요
      const isNew = e.timeStamp - wheel.current.time > WHEEL_PAUSE
      const isScroll = isNew || e.ctrlKey ? shouldScroll(e) : wheel.current.isScroll
      wheel.current = { time: e.timeStamp, isScroll }
      if (isScroll) return // 브라우저가 페이지를 스크롤해요

      e.preventDefault()
      const rect = svg!.getBoundingClientRect()
      const delta = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY
      const speed = e.ctrlKey ? 0.01 : 0.0015
      zoomAt(
        Math.exp(-delta * speed),
        (e.clientX - rect.left) / rect.width,
        (e.clientY - rect.top) / rect.height,
      )
    }

    svg.addEventListener('wheel', handleWheel, { passive: false })
    return () => svg.removeEventListener('wheel', handleWheel)
  }, [zoomAt])

  function onPointerDown(e: PointerEvent<SVGSVGElement>) {
    if (e.button !== 0) return
    drag.current = { x: e.clientX, y: e.clientY, moved: false }
  }

  function onPointerMove(e: PointerEvent<SVGSVGElement>) {
    const start = drag.current
    if (!start || e.buttons === 0) return

    const dx = e.clientX - start.x
    const dy = e.clientY - start.y
    if (!start.moved && Math.hypot(dx, dy) < DRAG_START) return

    if (!start.moved) e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, moved: true }

    const boxWidth = e.currentTarget.getBoundingClientRect().width
    setView((v) => {
      const unitsPerPixel = MAP_WIDTH / v.zoom / boxWidth
      return keepInside({
        zoom: v.zoom,
        x: v.x - dx * unitsPerPixel,
        y: v.y - dy * unitsPerPixel,
      })
    })
  }

  // 지도를 끌다가 놓았을 때 건물이 눌리지 않게 막아요
  function onClickCapture(e: MouseEvent) {
    if (drag.current?.moved) e.stopPropagation()
    drag.current = null
  }

  return {
    svgRef,
    zoom: view.zoom,
    viewBox: `${view.x} ${view.y} ${MAP_WIDTH / view.zoom} ${MAP_HEIGHT / view.zoom}`,
    zoomAt,
    handlers: { onPointerDown, onPointerMove, onClickCapture },
  }
}
