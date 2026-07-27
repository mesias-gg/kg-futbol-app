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
  
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [groupName, setGroupName] = useState('')

  useEffect(() => {
    getSessions()
  }, [])

  async function getSessions() {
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

  async function deleteSession(id, groupName) {
    // Pedimos confirmación para evitar borrar por accidente
    if (window.confirm(`¿Seguro que quieres borrar la sesión "${groupName || 'Entrenamiento'}"?`)) {
      const { error } = await supabase.from('sessions').delete().eq('id', id)
      if (error) alert("Error: " + error.message)
      else getSessions() // Recargar la lista
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Calendario</h1>
        <button onClick={() => setShowForm(!showForm)} className="bg-sky-500 text-white px-4 py-2 rounded-lg font-bold text-sm">+ Sesión</button>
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
          <div key={s.id} className="bg-white p-4 rounded-2xl shadow-sm flex items-center active:bg-gray-50">
            {/* Parte izquierda: Tocar para abrir (flex-1 ocupa todo el espacio posible) */}
            <div onClick={() => onSelectSession(s.id)} className="flex-1 cursor-pointer">
              <div className="flex justify-between items-center mb-2">
                <span className="bg-sky-100 text-sky-700 px-3 py-1 rounded-full text-xs font-bold capitalize">
                  {formatDate(s.date)}
                </span>
                <span className="text-sm font-bold text-gray-800">{s.start_time} {s.end_time && `- ${s.end_time}`}</span>
              </div>
              <h3 className="font-bold text-gray-800 text-lg">{s.group_name || 'Entrenamiento General'}</h3>
              <p className="text-sm text-gray-400 mt-1">Toca para ver alumnos y pasar lista</p>
            </div>

            {/* Parte derecha: Botón de borrar */}
            <button 
              onClick={() => deleteSession(s.id, s.group_name)} 
              className="text-red-400 hover:text-red-600 ml-3 p-2"
              title="Borrar sesión"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        ))}
        {sessions.length === 0 && <p className="text-gray-500 text-center mt-10">No hay entrenamientos programados.</p>}
      </div>
    </div>
  )
}