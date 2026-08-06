/* The Lists root. Same tab, two faces: preparation before the trip, Today
   during it. The flip is derived from the trip dates, not a setting. */

import { TripHeader } from '@/components/TripHeader'
import { usePhase } from '@/data/hooks'
import { BeforeTrip } from './BeforeTrip'
import { DuringTrip } from './DuringTrip'

export function ListsScreen() {
  const phase = usePhase()

  return (
    <>
      <TripHeader />
      <div className="screen screen--nav">
        {phase?.phase === 'during' ? <DuringTrip /> : <BeforeTrip />}
      </div>
    </>
  )
}
