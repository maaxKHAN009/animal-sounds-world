import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';
import GameCanvas from './components/GameCanvas';
import Chatbot from './components/Chatbot';
import { useStore } from './store/useStore';
import { getUserLocal } from './lib/db';

export default function App() {
  const [loading, setLoading] = useState(true);
  const setUser = useStore(state => state.setUser);
  const user = useStore(state => state.user);

  useEffect(() => {
    getUserLocal().then(localUser => {
      if (localUser) setUser(localUser);
      setLoading(false);
    });
  }, [setUser]);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-zinc-900 text-white">Loading...</div>;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={!user ? <Login /> : <Navigate to={user.is_admin ? "/admin" : "/game"} />} />
        <Route path="/admin" element={user?.is_admin ? <AdminPanel /> : <Navigate to="/" />} />
        <Route path="/game" element={user && !user.is_admin ? <GameCanvas /> : <Navigate to="/" />} />
      </Routes>
      {user && !user.is_admin && <Chatbot />}
    </BrowserRouter>
  );
}
