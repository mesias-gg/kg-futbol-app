import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

export default function PlayersView({ onSelectPlayer }) {
  const [players, setPlayers] = useState([])
  const [showForm, setShowForm] = useState(false)
  
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [age, setAge] = useState('')
  const [preferredFoot, setPreferredFoot] = useState('Diestro')
  const [clothingSize, setClothingSize] = useState('S')
  const [allergies, setAllergies] = useState('')

  useEffect(() => { getPlayers() }, [])

  async function getPlayers() {
    const { data } = await supabase.from('players').select('*').order('name')
    if (data) setPlayers(data)
  }

  async function addPlayer(e) {
    e.preventDefault()
    const { error } = await supabase.from('players').insert([{ 
      name, phone, category: age + ' años', clothing_size: clothingSize, allergies: allergies || 'Ninguna', preferred_foot: preferredFoot 
    }])
    if (error) alert(error.message)
    else {
      setName(''); setPhone(''); setAge(''); setPreferredFoot('Diestro'); setClothingSize('S'); setAllergies('')
      setShowForm(false)
      getPlayers()
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Jugadores</h1>
        <button onClick={() => setShowForm(!showForm)} className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold text-sm">+ Añadir</button>
      </div>

      {showForm && (
        <form onSubmit={addPlayer} className="bg-white p-4 rounded-2xl shadow-sm mb-4 space-y-3">
          <input placeholder="Nombre completo" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-300" required />
          <input placeholder="Teléfono padre/madre" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-300" />
          <input type="number" placeholder="Edad" value={age} onChange={(e) => setAge(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-300" required />
          
          <div className="flex gap-3">
            <select value={preferredFoot} onChange={(e) => setPreferredFoot(e.target.value)} className="flex-1 px-3 py-2 rounded-lg border border-gray-300 bg-white">
              <option value="Diestro">Diestro</option>
              <option value="Zurdo">Zurdo</option>
              <option value="Ambidiestro">Ambidiestro</option>
            </select>
            <select value={clothingSize} onChange={(e) => setClothingSize(e.target.value)} className="flex-1 px-3 py-2 rounded-lg border border-gray-300 bg-white">
              <option value="XS">Talla XS</option>
              <option value="S">Talla S</option>
              <option value="M">Talla M</option>
              <option value="L">Talla L</option>
              <option value="XL">Talla XL</option>
            </select>
          </div>

          <input placeholder="Alergias / Condiciones (Ej: Asma)" value={allergies} onChange={(e) => setAllergies(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-gray-300" />
          
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg font-bold">Guardar Jugador</button>
        </form>
      )}

      <div className="space-y-3">
        {players.map(p => (
          <div key={p.id} onClick={() => onSelectPlayer(p.id)} className="bg-white p-4 rounded-2xl shadow-sm flex items-center space-x-4 cursor-pointer active:bg-gray-50">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-bold text-xl">
              {p.name.charAt(0)}
            </div>
            <div>
              <p className="font-bold text-gray-800">{p.name}</p>
              <p className="text-sm text-gray-500">{p.category} - {p.preferred_foot}</p>
            </div>
          </div>
        ))}
        {players.length === 0 && <p className="text-gray-500 text-center mt-10">No hay jugadores aún.</p>}
      </div>
    </div>
  )
}