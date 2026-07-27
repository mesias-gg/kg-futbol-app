import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

export default function SessionDetailView({ sessionId, onBack }) {
  const [sessionInfo, setSessionInfo] = useState(null)
  const [assignedPlayers, setAssignedPlayers] = useState([])
  const [allPlayers, setAllPlayers] = useState([])
  const [showAddPlayers, setShowAddPlayers] = useState(false)

  useEffect(() => {
    getSessionData()
  }, [sessionId])

  async function getSessionData() {
    // 1. Info de la sesión
    const { data: sessionData } = await supabase.from('sessions').select('*').eq('id', sessionId).single()
    setSessionInfo(sessionData)

    // 2. Jugadores apuntados a esta sesión
    const { data: assignedData } = await supabase
      .from('session_players')
      .select('id, attended, paid, players(id, name)')
      .eq('session_id', sessionId)
    
    setAssignedPlayers(assignedData || [])

    // 3. Todos los jugadores (para poder añadirlos)
    const { data: allData } = await supabase.from('players').select('id, name').order('name')
    setAllPlayers(allData || [])
  }

  async function addPlayerToSession(playerId) {
    const { error } = await supabase.from('session_players').insert([{ session_id: sessionId, player_id: playerId }])
    if (error) alert("Error: " + error.message)
    else getSessionData()
  }

  async function toggleAttendance(spId, currentStatus) {
    const { error } = await supabase.from('session_players').update({ attended: !currentStatus }).eq('id', spId)
    if (error) alert("Error: " + error.message)
    else getSessionData()
  }

  async function togglePayment(spId, currentStatus) {
    const { error } = await supabase.from('session_players').update({ paid: !currentStatus }).eq('id', spId)
    if (error) alert("Error: " + error.message)
    else getSessionData()
  }

  async function removePlayer(spId) {
    const { error } = await supabase.from('session_players').delete().eq('id', spId)
    if (error) alert("Error: " + error.message)
    else getSessionData()
  }

  if (!sessionInfo) return <p className="text-center mt-10">Cargando sesión...</p>

  // Filtrar jugadores que aún no están en la sesión
  const availableToAdd = allPlayers.filter(p => !assignedPlayers.some(ap => ap.players.id === p.id))

  return (
    <div>
      <button onClick={onBack} className="mb-4 text-green-600 font-bold flex items-center">
        <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        Volver al Calendario
      </button>

      <div className="bg-white p-4 rounded-2xl shadow-sm mb-6">
        <h2 className="text-xl font-bold text-gray-800">{sessionInfo.group_name || 'Entrenamiento'}</h2>
        <p className="text-gray-500">{new Date(sessionInfo.date + 'T00:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <p className="text-gray-500 font-bold">{sessionInfo.start_time} {sessionInfo.end_time && `- ${sessionInfo.end_time}`}</p>
      </div>

      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-gray-800">Jugadores ({assignedPlayers.length})</h3>
        <button onClick={() => setShowAddPlayers(!showAddPlayers)} className="bg-green-600 text-white px-3 py-1.5 rounded-lg font-bold text-sm">+ Añadir</button>
      </div>

      {/* LISTA PARA AÑADIR JUGADORES */}
      {showAddPlayers && (
        <div className="bg-white p-4 rounded-2xl shadow-sm mb-4 max-h-60 overflow-y-auto">
          {availableToAdd.length === 0 ? (
            <p className="text-center text-gray-500 text-sm">Todos los jugadores ya están añadidos.</p>
          ) : (
            availableToAdd.map(p => (
              <div key={p.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                <span className="text-gray-700">{p.name}</span>
                <button onClick={() => addPlayerToSession(p.id)} className="bg-blue-100 text-blue-600 px-3 py-1 rounded-lg text-xs font-bold">Añadir</button>
              </div>
            ))
          )}
        </div>
      )}

      {/* LISTA DE JUGADORES EN LA SESIÓN */}
      <div className="space-y-3">
        {assignedPlayers.map(sp => (
          <div key={sp.id} className="bg-white p-4 rounded-2xl shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-bold">
                  {sp.players.name.charAt(0)}
                </div>
                <p className="font-bold text-gray-800">{sp.players.name}</p>
              </div>
              <button onClick={() => removePlayer(sp.id)} className="text-red-400 text-xs">Quitar</button>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={() => toggleAttendance(sp.id, sp.attended)}
                className={`flex-1 py-2 rounded-lg font-bold text-sm ${sp.attended ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-500'}`}
              >
                {sp.attended ? '✅ Presente' : '❌ Ausente'}
              </button>
              <button 
                onClick={() => togglePayment(sp.id, sp.paid)}
                className={`flex-1 py-2 rounded-lg font-bold text-sm ${sp.paid ? 'bg-yellow-400 text-white' : 'bg-gray-100 text-gray-500'}`}
              >
                {sp.paid ? '💰 Pagado' : '💸 Pendiente'}
              </button>
            </div>
          </div>
        ))}
        {assignedPlayers.length === 0 && <p className="text-gray-500 text-center mt-10">No hay jugadores en esta sesión. ¡Añádelos!</p>}
      </div>
    </div>
  )
}