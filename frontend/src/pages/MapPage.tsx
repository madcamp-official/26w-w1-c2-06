import { useState } from 'react'
import CampusMap from '../features/map/CampusMap'
import type { Status } from '../features/map/mockData'
import { useIsNight } from '../features/map/useIsNight'
import StatusPicker from '../features/status/StatusPicker'
import './MapPage.css'

export default function MapPage() {
  const [myStatus, setMyStatus] = useState<Status>('study')
  const [myPlaceId, setMyPlaceId] = useState('n1')
  const isNight = useIsNight()

  return (
    <main className="map-page">
      <CampusMap
        myStatus={myStatus}
        myPlaceId={myPlaceId}
        onSelectPlace={setMyPlaceId}
        isNight={isNight}
      />
      <aside className="map-panel">
        <StatusPicker value={myStatus} onChange={setMyStatus} />
      </aside>
      <small>© OpenStreetMap contributors</small>
    </main>
  )
}
