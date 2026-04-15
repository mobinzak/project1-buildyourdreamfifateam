import { useState } from 'react'
import axios from 'axios'

const formations = {
  '4-4-2': { GK:1, DEF:4, MID:4, FWD:2 },
  '4-3-3': { GK:1, DEF:4, MID:3, FWD:3 },
  '3-5-2': { GK:1, DEF:3, MID:5, FWD:2 },
}

export default function Dashboard() {
  const [budget, setBudget]       = useState(5000000)
  const [formation, setFormation] = useState('4-4-2')
  const [team, setTeam]           = useState([])

  const optimizeTeam = async () => {
    const res = await axios.post('http://localhost:5000/api/optimize', {
      budget,
      formation: formations[formation]
    })
    setTeam(res.data)
  }

  return (
    <div>
      <input type="range" min={1000000} max={20000000}
             value={budget} onChange={e => setBudget(+e.target.value)} />
      <select value={formation} onChange={e => setFormation(e.target.value)}>
        {Object.keys(formations).map(f => <option key={f}>{f}</option>)}
      </select>
      <button onClick={optimizeTeam}>Build Best Team</button>
      {/* render team lineup here */}
    </div>
  )
}