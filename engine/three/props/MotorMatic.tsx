import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';

export interface MotorMaticProps {
  position: [number, number, number];
  rotationY?: number;
  color?: string;
  hasHelmet?: boolean;
  plateText?: string;
}

function createLicensePlateTexture(plateText: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#14171C';
    ctx.fillRect(0, 0, 160, 64);
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, 154, 58);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(plateText, 80, 42);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Lightweight procedural Indonesian Matic Scooter (Motor Matic)
 * Includes tires, metallic rims, brake disc, front shield, footboard, seat,
 * mirrors, exhaust, kickstand lean (0.09 rad), license plate, optional helmet,
 * and mandatory ground contact shadow.
 */
export const MotorMatic: React.FC<MotorMaticProps> = ({
  position,
  rotationY = 0,
  color = '#263238',
  hasHelmet = false,
  plateText = 'B 4821 KSR',
}) => {
  const plateTex = useMemo(() => createLicensePlateTexture(plateText), [plateText]);

  useEffect(() => {
    return () => {
      plateTex.dispose();
    };
  }, [plateTex]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Mandatory Ground Contact Shadow */}
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.72, 20]} />
        <meshBasicMaterial color="#0F1218" transparent opacity={0.42} depthWrite={false} />
      </mesh>

      {/* Kickstand */}
      <mesh position={[-0.14, 0.14, -0.04]} rotation={[0, 0, 0.36]} castShadow>
        <cylinderGeometry args={[0.012, 0.014, 0.28, 8]} />
        <meshStandardMaterial color="#37474F" roughness={0.5} metalness={0.6} />
      </mesh>

      {/* Main Scooter Body with subtle kickstand lean (0.09 rad) */}
      <group rotation={[0, 0, 0.09]}>
        {/* FRONT WHEEL (+Z = +0.52) */}
        <group position={[0, 0.2, 0.52]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 0.09, 18]} />
            <meshStandardMaterial color="#1F2226" roughness={0.85} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.125, 0.125, 0.095, 14]} />
            <meshStandardMaterial color="#90A4AE" roughness={0.38} metalness={0.65} />
          </mesh>
          {/* Brake Disc */}
          <mesh position={[0.052, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.09, 0.09, 0.012, 14]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.35} metalness={0.75} />
          </mesh>
        </group>

        {/* REAR WHEEL (-Z = -0.48) */}
        <group position={[0, 0.2, -0.48]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 0.1, 18]} />
            <meshStandardMaterial color="#1F2226" roughness={0.85} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.125, 0.125, 0.105, 14]} />
            <meshStandardMaterial color="#90A4AE" roughness={0.38} metalness={0.65} />
          </mesh>
        </group>

        {/* FRONT FORK & FENDER */}
        <mesh position={[0, 0.38, 0.44]} rotation={[-0.24, 0, 0]} castShadow>
          <boxGeometry args={[0.14, 0.34, 0.08]} />
          <meshStandardMaterial color="#26292E" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.36, 0.54]} rotation={[0.3, 0, 0]} castShadow>
          <boxGeometry args={[0.15, 0.05, 0.22]} />
          <meshStandardMaterial color={color} roughness={0.42} metalness={0.15} />
        </mesh>

        {/* FRONT SHIELD / TEBENG DEPAN */}
        <group position={[0, 0.62, 0.36]} rotation={[-0.22, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.34, 0.52, 0.16]} />
            <meshStandardMaterial color={color} roughness={0.38} metalness={0.18} />
          </mesh>
          {/* Headlight Lens */}
          <mesh position={[0, 0.06, 0.085]}>
            <boxGeometry args={[0.2, 0.1, 0.02]} />
            <meshStandardMaterial
              color="#E3F2FD"
              emissive="#E3F2FD"
              emissiveIntensity={0.35}
              roughness={0.15}
            />
          </mesh>
          {/* Left & Right Orange Turn Signals */}
          {[-0.12, 0.12].map((sx, idx) => (
            <mesh key={idx} position={[sx, 0.06, 0.084]}>
              <boxGeometry args={[0.04, 0.06, 0.018]} />
              <meshStandardMaterial color="#FFB300" roughness={0.3} />
            </mesh>
          ))}
          {/* Front License Plate */}
          <mesh position={[0, -0.14, 0.086]}>
            <planeGeometry args={[0.17, 0.07]} />
            <meshBasicMaterial map={plateTex} />
          </mesh>
        </group>

        {/* FOOTBOARD (DEK PIJAKAN) */}
        <mesh position={[0, 0.26, 0.08]} castShadow receiveShadow>
          <boxGeometry args={[0.32, 0.07, 0.44]} />
          <meshStandardMaterial color="#26292E" roughness={0.82} />
        </mesh>

        {/* REAR BODY + TAILLIGHT + REAR PLATE */}
        <group position={[0, 0.52, -0.34]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.36, 0.3, 0.58]} />
            <meshStandardMaterial color={color} roughness={0.38} metalness={0.18} />
          </mesh>
          {/* Red Taillight */}
          <mesh position={[0, 0.05, -0.295]}>
            <boxGeometry args={[0.16, 0.075, 0.02]} />
            <meshStandardMaterial color="#D32F2F" emissive="#B71C1C" emissiveIntensity={0.3} />
          </mesh>
          {/* Rear Mudguard + Plate */}
          <mesh position={[0, -0.12, -0.31]} rotation={[0.25, 0, 0]}>
            <boxGeometry args={[0.14, 0.16, 0.03]} />
            <meshStandardMaterial color="#1F2226" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.13, -0.33]} rotation={[0.25, Math.PI, 0]}>
            <planeGeometry args={[0.16, 0.065]} />
            <meshBasicMaterial map={plateTex} />
          </mesh>
        </group>

        {/* CONTOURED SEAT + GRAB RAIL */}
        <mesh position={[0, 0.69, -0.28]} castShadow>
          <boxGeometry args={[0.28, 0.09, 0.58]} />
          <meshStandardMaterial color="#212428" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.71, -0.61]} castShadow>
          <boxGeometry args={[0.22, 0.035, 0.09]} />
          <meshStandardMaterial color="#90A4AE" roughness={0.4} metalness={0.6} />
        </mesh>

        {/* HANDLEBAR, HEADLIGHT COWL & MIRRORS */}
        <group position={[0, 0.96, 0.28]}>
          <mesh castShadow>
            <boxGeometry args={[0.2, 0.12, 0.14]} />
            <meshStandardMaterial color={color} roughness={0.4} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.022, 0.022, 0.62, 10]} />
            <meshStandardMaterial color="#1E293B" roughness={0.7} />
          </mesh>
          {/* Left & Right Mirrors */}
          {[-0.22, 0.22].map((mx, idx) => (
            <group key={idx} position={[mx, 0.08, 0]}>
              <mesh rotation={[0, 0, mx < 0 ? 0.22 : -0.22]} castShadow>
                <cylinderGeometry args={[0.008, 0.008, 0.16, 6]} />
                <meshStandardMaterial color="#37474F" roughness={0.5} />
              </mesh>
              <mesh position={[mx < 0 ? -0.03 : 0.03, 0.08, 0]} castShadow>
                <boxGeometry args={[0.1, 0.065, 0.025]} />
                <meshStandardMaterial color="#1F2226" roughness={0.55} />
              </mesh>
            </group>
          ))}
        </group>

        {/* EXHAUST MUFFLER (Right Side) */}
        <group position={[0.2, 0.26, -0.38]} rotation={[0.18, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.042, 0.048, 0.44, 12]} />
            <meshStandardMaterial color="#1F2226" roughness={0.6} />
          </mesh>
          <mesh position={[0.03, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.036, 0.036, 0.3, 10]} />
            <meshStandardMaterial color="#B0BEC5" roughness={0.35} metalness={0.7} />
          </mesh>
        </group>

        {/* OPTIONAL HALF-FACE HELMET ON SEAT */}
        {hasHelmet && (
          <group position={[0, 0.84, -0.22]} rotation={[0.1, 0.25, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.135, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.32} metalness={0.15} />
            </mesh>
            <mesh position={[0, -0.02, 0.11]}>
              <boxGeometry args={[0.18, 0.07, 0.05]} />
              <meshStandardMaterial
                color="#1E293B"
                transparent
                opacity={0.72}
                roughness={0.15}
              />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};
