import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../store/useStore';
import { getUnsyncedAnimals, markAnimalsSynced } from '../lib/db';
import AddAnimalModal from './AddAnimalModal';
import { Plus, LogOut, MapPin, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AnimationUtils from '../lib/animations';
import SpriteRenderer from '../lib/spriteRenderer';

const MAP_SIZE = 2000;

// Generate detailed procedural map with biomes
const generateMapElements = () => {
  const elements = [];
  for (let i = 0; i < 300; i++) {
    const x = Math.random() * MAP_SIZE;
    const y = Math.random() * MAP_SIZE;
    const dist = Math.hypot(x - MAP_SIZE / 2, y - MAP_SIZE / 2);
    
    let type = 'tree';
    if (dist > 800) type = Math.random() > 0.6 ? 'desert' : 'rock';
    else if (dist > 600) type = Math.random() > 0.5 ? 'lake' : 'mountain';
    else type = Math.random() > 0.4 ? 'tree' : 'bush';

    elements.push({
      id: i,
      x,
      y,
      type,
      size: Math.random() * 30 + 15,
      rotation: Math.random() * Math.PI * 2,
      color: type === 'tree' ? `hsl(120, ${50 + Math.random() * 30}%, ${30 + Math.random() * 20}%)` : '',
    });
  }
  return elements;
};

const mapElements = generateMapElements();

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerPosRef = useRef({ x: MAP_SIZE / 2, y: MAP_SIZE / 2 });
  const [showAddModal, setShowAddModal] = useState(false);
  const [nearestAnimal, setNearestAnimal] = useState<any>(null);
  const [fps, setFps] = useState(60);
  const [showMap, setShowMap] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timeRef = useRef(0);
  const particlesRef = useRef<any[]>([]);
  
  const user = useStore(state => state.user);
  const animals = useStore(state => state.animals);
  const setAnimals = useStore(state => state.setAnimals);
  const isOnline = useStore(state => state.isOnline);
  const navigate = useNavigate();

  // Sync logic
  useEffect(() => {
    const syncData = async () => {
      if (!isOnline) return;
      try {
        const unsynced = await getUnsyncedAnimals();
        if (unsynced.length > 0) {
          await fetch('/api/animals/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ animals: unsynced }),
          });
          await markAnimalsSynced(unsynced.map(a => a.id!));
        }

        const res = await fetch('/api/animals');
        const data = await res.json();
        setAnimals(data.animals);
      } catch (err) {
        console.error('Sync failed', err);
      }
    };

    syncData();
    const interval = setInterval(syncData, 10000);
    return () => clearInterval(interval);
  }, [isOnline, setAnimals]);

  // Game Loop with Enhanced Visuals
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const keys = { w: false, a: false, s: false, d: false, ArrowUp: false, ArrowLeft: false, ArrowDown: false, ArrowRight: false };
    const handleKeyDown = (e: KeyboardEvent) => { if (keys.hasOwnProperty(e.key)) keys[e.key as keyof typeof keys] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { if (keys.hasOwnProperty(e.key)) keys[e.key as keyof typeof keys] = false; };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let animationFrameId: number;
    const speed = 5;
    let frameCount = 0;
    let lastFrameTime = Date.now();

    const render = () => {
      frameCount++;
      timeRef.current += 16; // ~60fps
      
      // Calculate FPS
      const now = Date.now();
      if (now - lastFrameTime >= 1000) {
        setFps(frameCount);
        frameCount = 0;
        lastFrameTime = now;
      }

      // Update position
      let { x, y } = playerPosRef.current;
      if (keys.w || keys.ArrowUp) y -= speed;
      if (keys.s || keys.ArrowDown) y += speed;
      if (keys.a || keys.ArrowLeft) x -= speed;
      if (keys.d || keys.ArrowRight) x += speed;

      x = Math.max(0, Math.min(MAP_SIZE, x));
      y = Math.max(0, Math.min(MAP_SIZE, y));
      playerPosRef.current = { x, y };

      // Update particles
      particlesRef.current = particlesRef.current.filter(p => {
        p.life -= 0.02;
        p.x += p.vx;
        p.y += p.vy;
        return p.life > 0;
      });

      // Draw
      const { width, height } = canvas;
      
      // Background gradient
      const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
      bgGradient.addColorStop(0, '#0F0F1E');
      bgGradient.addColorStop(0.5, '#1A1A2E');
      bgGradient.addColorStop(1, '#16213E');
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2 - x;
      const cy = height / 2 - y;

      ctx.save();
      ctx.translate(cx, cy);

      // Terrain base with gradient
      const terrainGradient = ctx.createLinearGradient(0, 0, MAP_SIZE, MAP_SIZE);
      terrainGradient.addColorStop(0, '#1a472a');
      terrainGradient.addColorStop(0.5, '#2d5a3d');
      terrainGradient.addColorStop(1, '#1a3a2e');
      ctx.fillStyle = terrainGradient;
      ctx.fillRect(0, 0, MAP_SIZE, MAP_SIZE);

      // Grid pattern for biome separation
      ctx.strokeStyle = 'rgba(100, 200, 100, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i < MAP_SIZE; i += 200) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, MAP_SIZE);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(MAP_SIZE, i);
        ctx.stroke();
      }

      // Render map elements with animations and sprites
      const waveOffset = (timeRef.current / 50) % 40;
      mapElements.forEach(el => {
        const sway = AnimationUtils.oscillate(timeRef.current + el.x * 0.01, 2);
        
        switch (el.type) {
          case 'tree':
            SpriteRenderer.drawTree(ctx, el.x, el.y, el.size, sway);
            break;
          case 'lake':
            SpriteRenderer.drawWater(ctx, el.x - el.size, el.y - el.size / 2, el.size * 2, el.size, waveOffset);
            break;
          case 'mountain':
            SpriteRenderer.drawMountain(ctx, el.x, el.y, el.size);
            break;
          case 'desert':
            SpriteRenderer.drawDune(ctx, el.x, el.y, el.size);
            break;
          case 'bush':
            ctx.fillStyle = '#6B8E23';
            ctx.beginPath();
            ctx.arc(el.x + sway * 0.3, el.y, el.size * 0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#8FBC8F';
            ctx.beginPath();
            ctx.arc(el.x + sway * 0.3 - el.size * 0.2, el.y - el.size * 0.3, el.size * 0.4, 0, Math.PI * 2);
            ctx.fill();
            break;
          case 'rock':
            ctx.fillStyle = '#696969';
            ctx.beginPath();
            ctx.arc(el.x, el.y, el.size * 0.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#A9A9A9';
            ctx.beginPath();
            ctx.arc(el.x - el.size * 0.2, el.y - el.size * 0.1, el.size * 0.3, 0, Math.PI * 2);
            ctx.fill();
            break;
        }
      });

      // Render animals with enhanced sprites and animations
      let closest = null;
      let minDist = Infinity;

      animals.forEach((animal, idx) => {
        const dist = Math.hypot(animal.x - x, animal.y - y);
        if (dist < minDist) {
          minDist = dist;
          closest = animal;
        }

        const bob = AnimationUtils.bob(timeRef.current + idx * 100, 2);
        const colors = ['#FF6B9D', '#FF1493', '#FF69B4', '#FFB6C1', '#FF8C69'];
        const color = colors[idx % colors.length];

        SpriteRenderer.drawAnimal(ctx, animal.x, animal.y, animal.custom_name, color, '#FF85B8', bob);

        // Name label with gradient background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(animal.x - 50, animal.y - 40, 100, 20);
        
        ctx.fillStyle = '#00FF88';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(animal.custom_name, animal.x, animal.y - 25);

        // Proximity indicator glow
        if (dist < 150) {
          ctx.strokeStyle = `rgba(0, 255, 136, ${1 - dist / 150})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(animal.x, animal.y, 25 + AnimationUtils.pulse(timeRef.current + idx, 0, 5), 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      if (minDist < 100) {
        setNearestAnimal(closest);
      } else {
        setNearestAnimal(null);
      }

      // Render player with enhanced sprite
      const playerBob = AnimationUtils.bob(timeRef.current);
      SpriteRenderer.drawPlayer(ctx, x, y, user?.username || 'Player', playerBob);

      // Username label
      ctx.fillStyle = '#00FFFF';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(user?.username || 'Player', x, y - 35);

      ctx.restore();

      // Render HUD
      ctx.fillStyle = 'rgba(20, 30, 50, 0.85)';
      ctx.fillRect(0, 0, 300, 180);
      ctx.strokeStyle = '#00FF88';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, 300, 180);

      ctx.fillStyle = '#00FF88';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`[PLAYER STATUS]`, 15, 20);
      
      ctx.fillStyle = '#00FFFF';
      ctx.font = '11px monospace';
      ctx.fillText(`User: ${user?.username}`, 15, 35);
      ctx.fillText(`Country: ${user?.country}`, 15, 50);
      ctx.fillText(`Pos: (${playerPosRef.current.x.toFixed(0)}, ${playerPosRef.current.y.toFixed(0)})`, 15, 65);
      ctx.fillText(`Animals: ${animals.length}`, 15, 80);
      ctx.fillText(`Status: ${isOnline ? '🟢 ONLINE' : '🔴 OFFLINE'}`, 15, 95);
      ctx.fillText(`FPS: ${fps}`, 15, 110);

      if (nearestAnimal) {
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(`[NEARBY ANIMAL]`, 15, 130);
        ctx.fillStyle = '#00FFFF';
        ctx.font = '11px monospace';
        ctx.fillText(`${nearestAnimal.custom_name} (${nearestAnimal.real_name})`, 15, 145);
        ctx.fillText(`🔊 Playing sounds...`, 15, 160);
        ctx.fillText(`Press SPACE to interact`, 15, 175);
      }

      // Minimap
      const minimapX = width - 150;
      const minimapY = 10;
      const minimapSize = 140;
      const scale = minimapSize / MAP_SIZE;

      ctx.fillStyle = 'rgba(20, 30, 50, 0.9)';
      ctx.fillRect(minimapX, minimapY, minimapSize, minimapSize);
      ctx.strokeStyle = '#00FF88';
      ctx.lineWidth = 2;
      ctx.strokeRect(minimapX, minimapY, minimapSize, minimapSize);

      // Minimap elements
      animals.forEach(animal => {
        ctx.fillStyle = '#FF1493';
        ctx.beginPath();
        ctx.arc(minimapX + animal.x * scale, minimapY + animal.y * scale, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Player icon
      ctx.fillStyle = '#00FFFF';
      ctx.beginPath();
      ctx.arc(minimapX + x * scale, minimapY + y * scale, 3, 0, Math.PI * 2);
      ctx.fill();

      // Minimap labels
      ctx.fillStyle = '#00FF88';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('[MINIMAP]', minimapX + 5, minimapY + minimapSize + 15);

      // Render particles
      SpriteRenderer.drawParticles(ctx, 0, 0, particlesRef.current);

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(animationFrameId);
    };
  }, [animals, user, isOnline, fps]);

  // Audio Playback
  useEffect(() => {
    if (nearestAnimal && nearestAnimal.sound_data) {
      if (!audioRef.current || audioRef.current.src !== nearestAnimal.sound_data) {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const audio = new Audio(nearestAnimal.sound_data);
        audio.play().catch(e => console.error('Audio play failed', e));
        audioRef.current = audio;
      }
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    }
  }, [nearestAnimal]);

  // Resize
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = () => {
    useStore.getState().setUser(null);
    navigate('/');
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      <canvas ref={canvasRef} className="block w-full h-full" />
      
      {/* Top Left Info Panel */}
      <div className="absolute top-4 left-4 flex items-center gap-3">
        <div className="backdrop-blur-md bg-gradient-to-br from-cyan-400/20 to-blue-500/20 border border-cyan-400/50 px-5 py-3 rounded-2xl shadow-xl font-semibold text-cyan-300 glow-cyan">
          <span className="text-sm">⚔️ {user?.username}</span>
          <span className="text-xs text-cyan-200 block">🌍 {user?.country}</span>
        </div>
        {!isOnline && (
          <div className="backdrop-blur-md bg-gradient-to-r from-red-500 to-orange-500 px-4 py-2 rounded-full text-white text-xs font-bold animate-pulse shadow-xl border border-red-400">
            🔴 OFFLINE
          </div>
        )}
      </div>

      {/* Top Right Controls */}
      <div className="absolute top-4 right-4 flex gap-3">
        <button
          onClick={() => setShowAddModal(true)}
          className="backdrop-blur-md bg-gradient-to-br from-lime-400/30 to-green-500/30 hover:from-lime-400/50 hover:to-green-500/50 border border-lime-400/70 text-lime-300 p-3 rounded-full shadow-lg hover:shadow-lime-500/50 transition-all duration-200 transform hover:scale-110"
          title="Add Animal Here (Q)"
        >
          <Plus size={24} />
        </button>
        <button
          onClick={handleLogout}
          className="backdrop-blur-md bg-gradient-to-br from-red-500/30 to-orange-600/30 hover:from-red-500/50 hover:to-orange-600/50 border border-red-500/70 text-red-300 p-3 rounded-full shadow-lg hover:shadow-red-500/50 transition-all duration-200 transform hover:scale-110"
          title="Logout"
        >
          <LogOut size={24} />
        </button>
      </div>

      {showAddModal && (
        <AddAnimalModal
          x={playerPosRef.current.x}
          y={playerPosRef.current.y}
          onClose={() => setShowAddModal(false)}
        />
      )}
      
      {/* Mobile Controls */}
      <div className="absolute bottom-8 left-8 sm:hidden opacity-70 z-10">
        <div className="grid grid-cols-3 gap-2 w-32 h-32">
          <div />
          <button className="backdrop-blur-md bg-gradient-to-br from-cyan-400/40 to-blue-500/40 border border-cyan-400/60 rounded-lg shadow-lg transform hover:scale-105 transition-all active:scale-95 text-cyan-300 font-bold" onTouchStart={() => { const e = new KeyboardEvent('keydown', { key: 'ArrowUp' }); window.dispatchEvent(e); }} onTouchEnd={() => { const e = new KeyboardEvent('keyup', { key: 'ArrowUp' }); window.dispatchEvent(e); }}>↑</button>
          <div />
          <button className="backdrop-blur-md bg-gradient-to-br from-cyan-400/40 to-blue-500/40 border border-cyan-400/60 rounded-lg shadow-lg transform hover:scale-105 transition-all active:scale-95 text-cyan-300 font-bold" onTouchStart={() => { const e = new KeyboardEvent('keydown', { key: 'ArrowLeft' }); window.dispatchEvent(e); }} onTouchEnd={() => { const e = new KeyboardEvent('keyup', { key: 'ArrowLeft' }); window.dispatchEvent(e); }}>←</button>
          <button className="backdrop-blur-md bg-gradient-to-br from-cyan-400/40 to-blue-500/40 border border-cyan-400/60 rounded-lg shadow-lg transform hover:scale-105 transition-all active:scale-95 text-cyan-300 font-bold" onTouchStart={() => { const e = new KeyboardEvent('keydown', { key: 'ArrowDown' }); window.dispatchEvent(e); }} onTouchEnd={() => { const e = new KeyboardEvent('keyup', { key: 'ArrowDown' }); window.dispatchEvent(e); }}>↓</button>
          <button className="backdrop-blur-md bg-gradient-to-br from-cyan-400/40 to-blue-500/40 border border-cyan-400/60 rounded-lg shadow-lg transform hover:scale-105 transition-all active:scale-95 text-cyan-300 font-bold" onTouchStart={() => { const e = new KeyboardEvent('keydown', { key: 'ArrowRight' }); window.dispatchEvent(e); }} onTouchEnd={() => { const e = new KeyboardEvent('keyup', { key: 'ArrowRight' }); window.dispatchEvent(e); }}>→</button>
        </div>
      </div>
    </div>
  );
}
