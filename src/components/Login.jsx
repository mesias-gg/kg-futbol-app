import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)

  const handleLogin = async (e) => {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
  }

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col justify-center bg-gray-100 p-6">
      <div className="bg-white p-8 rounded-2xl shadow-lg border-t-4 border-sky-500">
        <h1 className="text-3xl font-extrabold text-sky-600 mb-1 text-center tracking-wider">KG FUTBOL</h1>
        <p className="text-amber-500 text-center mb-8 font-semibold">Tecnificación Deportiva</p>
        <form onSubmit={handleLogin} className="space-y-4">
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-sky-500 focus:outline-none" required />
          <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-sky-500 focus:outline-none" required />
          <button type="submit" className="w-full bg-sky-500 text-white py-3 rounded-lg font-bold hover:bg-sky-600 transition-colors">Entrar</button>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        </form>
      </div>
    </div>
  )
}