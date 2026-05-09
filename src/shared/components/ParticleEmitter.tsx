/**
 * ParticleEmitter - Pixel particle effects for interactions
 * Presets: heart (#ffc8c8), crumb (#ffe8c0), petal (flower colors)
 */

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';

interface ParticleState {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  opacity: number;
}

interface ParticleEmitterProps {
  preset: 'heart' | 'crumb' | 'petal';
  active: boolean;
  position: { x: number; y: number };
  count?: number;
  onComplete?: () => void;
}

const PRESETS = {
  heart: {
    colors: ['#ffc8c8', '#ffaaaa', '#ffcccc'],
    sizes: [2, 3, 4],
    lifeRange: [800, 1200],
    vxRange: [-2, 2],
    vyRange: [-4, -1],
    gravity: 0,
    spread: 20,
  },
  crumb: {
    colors: ['#ffe8c0', '#ffe0a0', '#ffd888'],
    sizes: [1, 2, 3],
    lifeRange: [400, 800],
    vxRange: [-1, 3],
    vyRange: [-2, 2],
    gravity: 0.06,
    spread: 12,
  },
  petal: {
    colors: ['#f8a0b8', '#f8d070', '#ffb6c1', '#f0c040'],
    sizes: [2, 3],
    lifeRange: [2000, 4000],
    vxRange: [-0.5, 0.5],
    vyRange: [0.3, 0.8],
    gravity: 0,
    spread: 40,
  },
};

let nextId = 0;

export const ParticleEmitter: React.FC<ParticleEmitterProps> = ({
  preset,
  active,
  position,
  count = 8,
  onComplete,
}) => {
  const [particles, setParticles] = useState<ParticleState[]>([]);
  const frameRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const particlesRef = useRef<ParticleState[]>([]);
  const p = PRESETS[preset];

  // Spawn particles
  useEffect(() => {
    if (!active) {
      setParticles([]);
      particlesRef.current = [];
      return;
    }

    const newParticles: ParticleState[] = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 2;
      newParticles.push({
        id: nextId++,
        x: position.x + (Math.random() - 0.5) * p.spread,
        y: position.y,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * p.vxRange[1],
        vy: p.vyRange[0] + Math.random() * (p.vyRange[1] - p.vyRange[0]),
        size: p.sizes[Math.floor(Math.random() * p.sizes.length)],
        color: p.colors[Math.floor(Math.random() * p.colors.length)],
        life: p.lifeRange[0] + Math.random() * (p.lifeRange[1] - p.lifeRange[0]),
        opacity: 1,
      });
    }

    particlesRef.current = [...particlesRef.current, ...newParticles];
    setParticles([...particlesRef.current]);

    // Start animation loop if not running
    if (!frameRef.current) {
      frameRef.current = setInterval(() => {
        const alive = particlesRef.current.filter(pt => {
          pt.x += pt.vx * 0.5;
          pt.y += pt.vy * 0.5;
          pt.vy += p.gravity;
          pt.life -= 16;
          pt.opacity = Math.max(0, pt.life / 1000);
          return pt.life > 0;
        });
        if (alive.length === 0 && frameRef.current) {
          clearInterval(frameRef.current);
          frameRef.current = null;
          if (onComplete) onComplete();
        }
        particlesRef.current = alive;
        setParticles([...alive]);
      }, 16);
    }

    return () => {
      // Cleanup handled when all particles die
    };
  }, [active, count]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (frameRef.current) clearInterval(frameRef.current);
    };
  }, []);

  if (!active && particles.length === 0) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {particles.map(pt => (
        <View
          key={pt.id}
          style={[
            styles.particle,
            {
              left: pt.x,
              top: pt.y,
              width: pt.size,
              height: pt.size,
              backgroundColor: pt.color,
              opacity: pt.opacity,
              borderRadius: 1,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
  },
  particle: {
    position: 'absolute',
  },
});