import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import Login from './components/Login'
import CalendarView from './components/CalendarView'
import PlayersView from './components/PlayersView'
import ProfileView from './components/ProfileView'
import SessionDetailView from './components/SessionDetailView'

export default function App() {
  const [session, setSession] = useState(null)
  const [view, setView] = useState('calendar')
  const [selectedPlayer, setSelectedPlayer] = useState(null)
  const [selectedSession, setSelectedSession] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session))
    supabase.auth.onAuthStateChange((_event, session) => setSession(session))
  }, [])

  async function handleLogout() { await supabase.auth.signOut() }

  if (!session) return <Login />

  return (
    <div className="max-w-md mx-auto bg-gray-100 min-h-screen relative pb-20">
      
      {/* HEADER */}
      {view !== 'profile' && view !== 'sessionDetail' && (
        <div className="bg-white p-4 flex justify-between items-center border-b border-gray-200">
          <h1 className="font-extrabold text-xl tracking-wider text-sky-600">⚽ KG FUTBOL</h1>
          <button onClick={handleLogout} className="text-sm text-gray-500">Salir</button>
        </div>
      )}

      {/* CONTENIDO PRINCIPAL */}
      <div className="p-4">
        {view === 'calendar' && <CalendarView onSelectSession={(id) => { setSelectedSession(id); setView('sessionDetail') }} />}
        {view === 'players' && <PlayersView onSelectPlayer={(id) => { setSelectedPlayer(id); setView('profile') }} />}
        {view === 'profile' && <ProfileView playerId={selectedPlayer} onBack={() => setView('players')} />}
        
        {view === 'sessionDetail' && (
          <SessionDetailView sessionId={selectedSession} onBack={() => setView('calendar')} />
        )}
      </div>

      {/* BARRA INFERIOR */}
      {view !== 'profile' && view !== 'sessionDetail' && (
        <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-200 flex justify-around py-3 shadow-lg">
          <button onClick={() => setView('calendar')} className={`flex flex-col items-center ${view === 'calendar' ? 'text-sky-500' : 'text-gray-400'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            <span className="text-xs mt-1">Calendario</span>
          </button>
          <button onClick={() => setView('players')} className={`flex flex-col items-center ${view === 'players' ? 'text-sky-500' : 'text-gray-400'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
            <span className="text-xs mt-1">Jugadores</span>
          </button>
        </nav>
      )}
    </div>
  )
}