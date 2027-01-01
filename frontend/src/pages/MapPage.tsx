import { useState } from 'react'
import CampusMap from '../features/map/CampusMap'
import { getTotalCounts, type Filter, type Status } from '../features/map/mockData'
import { useIsNight } from '../features/map/useIsNight'
import StatusFilter from '../features/status/StatusFilter'
import StatusPicker from '../features/status/StatusPicker'
import './MapPage.css'

export default function MapPage() {
  const [myStatus, setMyStatus] = useState<Status>('study')
  const [myPlaceId, setMyPlaceId] = useState('n1')
  const [filter, setFilter] = useState<Filter>('all')
  const isNight = useIsNight()

  // 자는중만 보다가 밤이 되면 그 줄이 없어지니까 전체로 돌아가요
  const activeFilter = isNight && filter === 'sleep' ? 'all' : filter

  // 캠프 전체 인원에 나도 더해요
  const counts = getTotalCounts()
  counts[myStatus] += 1

  return (
    <main className="map-page">
      <CampusMap
        myStatus={myStatus}
        myPlaceId={myPlaceId}
        onSelectPlace={setMyPlaceId}
        isNight={isNight}
        filter={activeFilter}
      />
      <aside className="map-panel">
        <StatusPicker value={myStatus} onChange={setMyStatus} />
        <StatusFilter
          counts={counts}
          value={activeFilter}
          onChange={setFilter}
          isNight={isNight}
        />
      </aside>
      <small>© OpenStreetMap contributors</small>
    </main>
  )
}
