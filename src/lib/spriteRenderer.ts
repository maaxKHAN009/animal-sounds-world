// Sprite rendering utilities for pixel art

export interface Sprite {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  shadowColor?: string;
}

export const SpriteRenderer = {
  // Draw pixel art tree
  drawTree: (ctx: CanvasRenderingContext2D, x: number, y: number, size: number = 20, sway: number = 0) => {
    // Trunk
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(x - 4 + sway * 0.5, y + size * 0.5, 8, size * 0.4);

    // Foliage - layered circles for pixel style
    ctx.fillStyle = '#2D5016';
    ctx.beginPath();
    ctx.arc(x + sway * 0.5, y - size * 0.2, size * 0.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3D6B1F';
    ctx.beginPath();
    ctx.arc(x + sway * 0.5, y + size * 0.1, size * 0.5, 0, Math.PI * 2);
    ctx.fill();

    // Highlight for depth
    ctx.fillStyle = '#4A7C2C';
    ctx.beginPath();
    ctx.arc(x + sway * 0.5 - size * 0.15, y - size * 0.1, size * 0.25, 0, Math.PI * 2);
    ctx.fill();
  },

  // Draw water with waves
  drawWater: (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, waveOffset: number) => {
    // Water base
    ctx.fillStyle = '#1E90FF';
    ctx.fillRect(x, y, width, height);

    // Wave pattern 1 (darker)
    ctx.fillStyle = '#1873CC';
    for (let i = 0; i < width; i += 20) {
      ctx.beginPath();
      ctx.arc(x + i + waveOffset, y + 10, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wave pattern 2 (lighter)
    ctx.fillStyle = '#4DA6FF';
    for (let i = 10; i < width; i += 20) {
      ctx.beginPath();
      ctx.arc(x + i + waveOffset, y + 15, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shine line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y + 5);
    ctx.lineTo(x + width, y + 5);
    ctx.stroke();
  },

  // Draw mountain/hill
  drawMountain: (ctx: CanvasRenderingContext2D, x: number, y: number, size: number = 30) => {
    // Base
    ctx.fillStyle = '#A0A0A0';
    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.lineTo(x, y - size * 1.2);
    ctx.lineTo(x + size, y);
    ctx.fill();

    // Highlight
    ctx.fillStyle = '#C0C0C0';
    ctx.beginPath();
    ctx.moveTo(x - size * 0.5, y - size * 0.4);
    ctx.lineTo(x, y - size * 1.2);
    ctx.lineTo(x + size * 0.3, y - size * 0.3);
    ctx.fill();

    // Snow cap
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(x - size * 0.3, y - size * 0.7);
    ctx.lineTo(x, y - size * 1.2);
    ctx.lineTo(x + size * 0.3, y - size * 0.7);
    ctx.fill();
  },

  // Draw desert sand dune
  drawDune: (ctx: CanvasRenderingContext2D, x: number, y: number, size: number = 25) => {
    // Sand gradient
    const gradient = ctx.createLinearGradient(x - size, y, x + size, y - size);
    gradient.addColorStop(0, '#DEB887');
    gradient.addColorStop(0.5, '#F4A460');
    gradient.addColorStop(1, '#DAA520');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.lineTo(x, y - size);
    ctx.lineTo(x + size, y);
    ctx.fill();

    // Shadow
    ctx.fillStyle = '#CD853F';
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.lineTo(x + size * 0.7, y - size * 0.3);
    ctx.lineTo(x + size, y);
    ctx.fill();
  },

  // Draw generic animal (pixel circle with features)
  drawAnimal: (ctx: CanvasRenderingContext2D, x: number, y: number, name: string, colorStart: string, colorEnd: string, bob: number = 0) => {
    const size = 18;
    
    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(x, y + size + 5, size, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body gradient
    const bodyGradient = ctx.createLinearGradient(x - size, y - size, x + size, y + size);
    bodyGradient.addColorStop(0, colorStart);
    bodyGradient.addColorStop(1, colorEnd);
    
    ctx.fillStyle = bodyGradient;
    ctx.beginPath();
    ctx.arc(x, y + bob, size, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x - 6, y + bob - 3, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 6, y + bob - 3, 3, 0, Math.PI * 2);
    ctx.fill();

    // Pupils
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(x - 6, y + bob - 3, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 6, y + bob - 3, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Nose
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(x, y + bob + 2, 2, 0, Math.PI * 2);
    ctx.fill();
  },

  // Draw player avatar
  drawPlayer: (ctx: CanvasRenderingContext2D, x: number, y: number, username: string, bob: number = 0) => {
    const size = 16;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(x, y + size + 8, size * 1.2, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head
    const headGradient = ctx.createLinearGradient(x - size, y - size, x + size, y + size);
    headGradient.addColorStop(0, '#FFB6C1');
    headGradient.addColorStop(1, '#FF69B4');
    
    ctx.fillStyle = headGradient;
    ctx.beginPath();
    ctx.arc(x, y + bob - 10, size * 0.6, 0, Math.PI * 2);
    ctx.fill();

    // Body
    const bodyGradient = ctx.createLinearGradient(x - size, y + bob - 5, x + size, y + bob + 15);
    bodyGradient.addColorStop(0, '#4169E1');
    bodyGradient.addColorStop(1, '#1E90FF');
    
    ctx.fillStyle = bodyGradient;
    ctx.beginPath();
    ctx.ellipse(x, y + bob + 5, size * 0.7, size, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x - 4, y + bob - 12, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 4, y + bob - 12, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Pupils
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(x - 4, y + bob - 12, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 4, y + bob - 12, 1, 0, Math.PI * 2);
    ctx.fill();
  },

  // Particle effect for movement
  drawParticles: (ctx: CanvasRenderingContext2D, x: number, y: number, particles: any[]) => {
    particles.forEach(p => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });
  },
};

export default SpriteRenderer;
