import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

// Función para poner la fecha bonita en español
function formatDate(dateStr) {
  const options = { weekday: 'long', day: 'numeric', month: 'long' }
  const date = new Date(dateStr + 'T00:00:00') 
  return date.toLocaleDateString('es-ES', options)
}

export default function CalendarView({ onSelectSession }) {
  const [sessions, setSessions] = useState([])
  const [showForm, setShowForm] = useState(false)
  
  // Campos del formulario
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [groupName, setGroupName] = useState('')

  useEffect(() => {
    getSessions()
  }, [])

  async function getSessions() {
    // Ordenamos por fecha y por hora de inicio
    const { data, error } = await supabase.from('sessions').select('*').order('date', { ascending: true }).order('start_time', { ascending: true })
    if (error) console.log('error', error)
    else setSessions(data)
  }

  async function addSession(e) {
    e.preventDefault()
    const { error } = await supabase.from('sessions').insert([{ 
      date, start_time: startTime, end_time: endTime, group_name: groupName 
    }])
    if (error) alert("Error: " + error.message)
    else {
      setDate(''); setStartTime(''); setEndTime(''); setGroupName('')
      setShowForm(false)
      getSessions()
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Calendario</h1>
        <button onClick={() => setShowForm(!showForm)} className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold text-sm">+ Sesión</button>
      </div>

      {showForm && (
        <form onSubmit={addSession} className="bg-white p-4 rounded-2xl shadow-sm mb-6 space-y-3">
          <h3 className="font-bold text-gray-700">Nueva Sesión de Entreno</h3>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-300" required />
          
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-xs text-gray-500">Inicio</label>
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-300" required />
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-500">Fin</label>
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-300" />
            </div>
          </div>

          <input placeholder="Nombre del grupo (Ej: Sub-12)" value={groupName} onChange={(e) => setGroupName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-300" />
          
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg font-bold">Crear Sesión</button>
        </form>
      )}

      <div className="space-y-4">
        {sessions.map(s => (
          <div key={s.id} onClick={() => onSelectSession(s.id)} className="bg-white p-4 rounded-2xl shadow-sm cursor-pointer active:bg-gray-50">
            <div className="flex justify-between items-center mb-2">
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold capitalize">
                {formatDate(s.date)}
              </span>
              <span className="text-sm font-bold text-gray-800">{s.start_time} {s.end_time && `- ${s.end_time}`}</span>
            </div>
            <h3 className="font-bold text-gray-800 text-lg">{s.group_name || 'Entrenamiento General'}</h3>
            <p className="text-sm text-gray-400 mt-1">Toca para ver alumnos y pasar lista</p>
          </div>
        ))}
        {sessions.length === 0 && <p className="text-gray-500 text-center mt-10">No hay entrenamientos programados.</p>}
      </div>
    </div>
  )
}