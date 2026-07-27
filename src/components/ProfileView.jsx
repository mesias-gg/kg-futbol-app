import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

const criteria = [
  { key: 'control', label: 'Control y Orientación' },
  { key: 'dribbling', label: 'Conducción' },
  { key: 'passing', label: 'Pase' },
  { key: 'shooting', label: 'Remate' },
  { key: 'defense', label: 'Defensa' },
  { key: 'decision_making', label: 'Toma de Decisiones' },
  { key: 'positioning', label: 'Posicionamiento Táctico' },
  { key: 'speed', label: 'Velocidad y Agilidad' },
  { key: 'stamina', label: 'Resistencia' },
  { key: 'attitude', label: 'Actitud' }
]

export default function ProfileView({ playerId, onBack }) {
  const [player, setPlayer] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  
  // Datos para estadísticas
  const [attPercentage, setAttPercentage] = useState(0)
  const [evaluation, setEvaluation] = useState(null)
  const [showEvalForm, setShowEvalForm] = useState(false)
  
  // Estados para editar datos básicos
  const [editName, setEditName] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [editAge, setEditAge] = useState('')
  const [editFoot, setEditFoot] = useState('Diestro')
  const [editSize, setEditSize] = useState('S')
  const [editAllergies, setEditAllergies] = useState('')

  // Estados para evaluar
  const [scores, setScores] = useState({})
  const [comments, setComments] = useState('')

  useEffect(() => {
    getPlayer()
    getStats()
    getEvaluation()
  }, [playerId])

  async function getPlayer() {
    const { data } = await supabase.from('players').select('*').eq('id', playerId).single()
    if (data) {
      setPlayer(data)
      setEditName(data.name)
      setEditPhone(data.phone || '')
      setEditAge(data.category || '')
      setEditFoot(data.preferred_foot || 'Diestro')
      setEditSize(data.clothing_size || 'S')
      setEditAllergies(data.allergies || '')
    }
  }

  async function getStats() {
    // Calculamos asistencia real
    const { data: attData } = await supabase.from('session_players').select('attended').eq('player_id', playerId)
    if (attData && attData.length > 0) {
      const present = attData.filter(a => a.attended).length
      setAttPercentage(Math.round((present / attData.length) * 100))
    } else {
      setAttPercentage(0)
    }
  }

  async function getEvaluation() {
    const { data } = await supabase.from('evaluations').select('*').eq('player_id', playerId).order('created_at', { ascending: false }).limit(1)
    if (data && data.length > 0) {
      setEvaluation(data[0])
      setScores(data[0])
      setComments(data[0].comments || '')
    } else {
      // Valores por defecto si no hay evaluación
      const defaultScores = {}
      criteria.forEach(c => defaultScores[c.key] = 5)
      setScores(defaultScores)
    }
  }

  async function saveChanges() {
    const { error } = await supabase.from('players').update({
      name: editName, phone: editPhone, category: editAge, preferred_foot: editFoot, clothing_size: editSize, allergies: editAllergies
    }).eq('id', playerId)

    if (error) alert("Error: " + error.message)
    else {
      setIsEditing(false)
      getPlayer()
    }
  }

  async function saveEvaluation() {
    const evaluationData = { ...scores, player_id: playerId, comments }
    
    // Si ya tenía una evaluación, la actualizamos. Si no, creamos una nueva.
    if (evaluation) {
      const { error } = await supabase.from('evaluations').update(evaluationData).eq('id', evaluation.id)
      if (error) alert("Error: " + error.message)
    } else {
      const { error } = await supabase.from('evaluations').insert([evaluationData])
      if (error) alert("Error: " + error.message)
    }
    
    setShowEvalForm(false)
    getEvaluation() // Recargar para ver las barras actualizadas
  }

  async function deletePlayer() {
    if (window.confirm("¿Seguro que quieres borrar a este jugador?")) {
      const { error } = await supabase.from('players').delete().eq('id', playerId)
      if (!error) onBack()
    }
  }

  function handleScoreChange(key, value) {
    setScores(prev => ({ ...prev, [key]: parseInt(value) }))
  }

  // Calcular media técnica actual
  const techScores = evaluation ? criteria.map(c => evaluation[c.key] || 5) : []
  const avgScore = techScores.length > 0 ? (techScores.reduce((a, b) => a + b, 0) / techScores.length).toFixed(1) : 'N/A'

  if (!player) return <p className="text-center mt-10">Cargando perfil...</p>

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <button onClick={onBack} className="text-green-600 font-bold flex items-center">
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Volver
        </button>
        {!isEditing ? (
          <button onClick={() => setIsEditing(true)} className="text-blue-600 font-bold text-sm">✏️ Editar</button>
        ) : (
          <button onClick={saveChanges} className="bg-green-600 text-white px-4 py-1 rounded-lg font-bold text-sm">Guardar</button>
        )}
      </div>

      {/* CABECERA DEL PERFIL */}
      <div className="bg-white rounded-2xl shadow-sm p-6 text-center mb-6">
        <div className="w-24 h-24 bg-green-500 rounded-full mx-auto flex items-center justify-center text-white text-4xl font-bold mb-4">
          {isEditing ? editName.charAt(0) : player.name.charAt(0)}
        </div>
        
        {isEditing ? (
          <div className="space-y-3 text-left">
            <input value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-300 text-center" />
            <input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} placeholder="Teléfono" className="w-full px-3 py-2 rounded-lg border border-gray-300 text-center" />
            <input value={editAge} onChange={(e) => setEditAge(e.target.value)} placeholder="Edad" className="w-full px-3 py-2 rounded-lg border border-gray-300 text-center" />
            <div className="flex gap-3">
              <select value={editFoot} onChange={(e) => setEditFoot(e.target.value)} className="flex-1 px-3 py-2 rounded-lg border border-gray-300 bg-white">
                <option value="Diestro">Diestro</option>
                <option value="Zurdo">Zurdo</option>
                <option value="Ambidiestro">Ambidiestro</option>
              </select>
              <select value={editSize} onChange={(e) => setEditSize(e.target.value)} className="flex-1 px-3 py-2 rounded-lg border border-gray-300 bg-white">
                <option value="XS">XS</option><option value="S">S</option><option value="M">M</option><option value="L">L</option><option value="XL">XL</option>
              </select>
            </div>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-gray-800">{player.name}</h2>
            <p className="text-gray-500">{player.category} | {player.preferred_foot}</p>
            <div className="mt-4 flex justify-center gap-4 text-sm text-gray-600">
              <span className="bg-gray-100 px-3 py-1 rounded-full">📞 {player.phone || 'Sin teléfono'}</span>
              <span className="bg-gray-100 px-3 py-1 rounded-full">👕 {player.clothing_size || 'N/A'}</span>
            </div>
          </>
        )}
      </div>

      {/* ESTADÍSTICAS GLOBALES */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-4 rounded-2xl shadow-sm text-center">
          <p className="text-3xl font-bold text-green-600">{attPercentage}%</p>
          <p className="text-sm text-gray-500">Asistencia</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm text-center">
          <p className="text-3xl font-bold text-blue-600">{avgScore}</p>
          <p className="text-sm text-gray-500">Media Técnica</p>
        </div>
      </div>

      {/* FICHA MÉDICA */}
      <div className="bg-white p-6 rounded-2xl shadow-sm mb-6">
        <h3 className="font-bold text-gray-800 mb-2">🏥 Ficha Médica</h3>
        {isEditing ? (
          <input value={editAllergies} onChange={(e) => setEditAllergies(e.target.value)} placeholder="Alergias" className="w-full px-3 py-2 rounded-lg border border-gray-300" />
        ) : (
          <p className="text-sm text-gray-600 bg-red-50 p-3 rounded-lg border border-red-100">
            {player.allergies || 'Sin alergias conocidas'}
          </p>
        )}
      </div>

      {/* FICHA TÉCNICA (Barras) */}
      <div className="bg-white p-6 rounded-2xl shadow-sm mb-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-gray-800">📊 Ficha Técnica</h3>
          <button onClick={() => setShowEvalForm(!showEvalForm)} className="text-blue-600 font-bold text-sm">
            {showEvalForm ? 'Cancelar' : '✏️ Evaluar'}
          </button>
        </div>

        {showEvalForm ? (
          // FORMULARIO DE EVALUACIÓN
          <div className="space-y-4 mt-4">
            {criteria.map(c => (
              <div key={c.key}>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600">{c.label}</span>
                  <span className="text-sm font-bold text-green-600">{scores[c.key] || 5}</span>
                </div>
                <input 
                  type="range" min="1" max="10" 
                  value={scores[c.key] || 5} 
                  onChange={(e) => handleScoreChange(c.key, e.target.value)} 
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
                />
              </div>
            ))}
            <textarea 
              value={comments} 
              onChange={(e) => setComments(e.target.value)} 
              className="w-full px-3 py-2 rounded-lg border border-gray-300 mt-2" 
              placeholder="Comentarios del entrenador..."
            />
            <button onClick={saveEvaluation} className="w-full bg-green-600 text-white py-2 rounded-lg font-bold">Guardar Evaluación</button>
          </div>
        ) : (
          // BARRAS DE PROGRESO
          <div className="space-y-3">
            {evaluation ? (
              criteria.map(c => (
                <div key={c.key}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-gray-600">{c.label}</span>
                    <span className="text-sm font-bold">{evaluation[c.key]}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-green-600 h-2.5 rounded-full" style={{ width: `${(evaluation[c.key] || 0) * 10}%` }}></div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 py-4">Aún no hay evaluaciones. ¡Pulsa "Evaluar" para empezar!</p>
            )}
          </div>
        )}
      </div>

      {/* BOTÓN BORRAR */}
      {!isEditing && (
        <button onClick={deletePlayer} className="w-full bg-red-50 text-red-600 py-3 rounded-lg font-bold border border-red-200">
          Borrar Jugador
        </button>
      )}
    </div>
  )
}