import React, { useId } from 'react';
import { RARITY_META } from '../data/creatures';
import type { Accessory, CreatureVisual, EyeStyle, MouthStyle, Rarity } from '../types/game';

interface CreatureArtProps {
  visual: CreatureVisual;
  rarity: Rarity;
  size?: number;
  className?: string;
  animate?: boolean;
  silhouette?: boolean;
}

function renderAccessory(acc: Accessory, accent: string, secondary: string): React.ReactNode {
  switch (acc) {
    case 'none':
      return null;
    case 'bananaPeel':
      return (
        <g>
          <path
            d="M28 74 C16 62, 16 42, 32 48 L36 62 Z"
            fill="#facc15"
            stroke="#713f12"
            strokeWidth="2.5"
          />
          <path
            d="M72 74 C84 62, 84 42, 68 48 L64 62 Z"
            fill="#fde047"
            stroke="#713f12"
            strokeWidth="2.5"
          />
          <path
            d="M44 17 C46 9, 54 9, 56 17"
            fill="none"
            stroke="#713f12"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      );
    case 'catEars':
      return (
        <g>
          <polygon points="24,33 30,10 44,25" fill={accent} stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="28,29 32,16 40,25" fill="#fda4af" />
          <polygon points="76,33 70,10 56,25" fill={accent} stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="72,29 68,16 60,25" fill="#fda4af" />
        </g>
      );
    case 'chickenComb':
      return (
        <path
          d="M36 22 C33 9, 44 7, 47 16 C51 5, 62 7, 60 18 C67 11, 74 18, 66 25 Z"
          fill="#ef4444"
          stroke="#7f1d1d"
          strokeWidth="2.2"
        />
      );
    case 'sharkFin':
      return (
        <path
          d="M46 23 C48 4, 66 6, 62 24 Z"
          fill="#0ea5e9"
          stroke="#0c4a6e"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      );
    case 'toasterSlots':
      return (
        <g>
          <rect x="33" y="13" width="13" height="14" rx="3" fill="#fde68a" stroke="#92400e" strokeWidth="2.2" />
          <rect x="54" y="11" width="13" height="16" rx="3" fill="#f59e0b" stroke="#92400e" strokeWidth="2.2" />
          <rect x="31" y="23" width="17" height="4" rx="2" fill="#334155" />
          <rect x="52" y="23" width="17" height="4" rx="2" fill="#334155" />
        </g>
      );
    case 'microwaveDoor':
      return (
        <g>
          <rect
            x="29"
            y="53"
            width="32"
            height="20"
            rx="4"
            fill="rgba(15, 23, 42, 0.72)"
            stroke="#38bdf8"
            strokeWidth="2"
          />
          <circle cx="45" cy="63" r="6" fill="#facc15" opacity="0.85" />
          <rect x="65" y="54" width="6" height="4" rx="1" fill="#4ade80" />
          <rect x="65" y="61" width="6" height="4" rx="1" fill="#f43f5e" />
        </g>
      );
    case 'fridgeDoor':
      return (
        <g>
          <line x1="28" y1="53" x2="72" y2="53" stroke="#1e3a8a" strokeWidth="2.5" />
          <rect x="64" y="39" width="4" height="10" rx="2" fill="#cbd5e1" stroke="#334155" strokeWidth="1.2" />
          <rect x="64" y="58" width="4" height="14" rx="2" fill="#cbd5e1" stroke="#334155" strokeWidth="1.2" />
          <circle cx="36" cy="62" r="3" fill="#ef4444" />
          <rect x="42" y="60" width="6" height="5" rx="1" fill="#facc15" />
        </g>
      );
    case 'crown':
      return (
        <g>
          <polygon
            points="31,24 34,8 44,18 50,5 56,18 66,8 69,24"
            fill="#facc15"
            stroke="#854d0e"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="17" r="2.6" fill="#ec4899" />
          <circle cx="38" cy="19" r="2" fill="#38bdf8" />
          <circle cx="62" cy="19" r="2" fill="#4ade80" />
        </g>
      );
    case 'halo':
      return (
        <ellipse
          cx="50"
          cy="11"
          rx="21"
          ry="6"
          fill="none"
          stroke="#fde047"
          strokeWidth="4"
        />
      );
    case 'antenna':
      return (
        <g>
          <line x1="50" y1="22" x2="39" y2="7" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          <line x1="50" y1="22" x2="62" y2="8" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          <circle cx="39" cy="7" r="3.5" fill="#ec4899" stroke="#1e293b" strokeWidth="1.5" />
          <circle cx="62" cy="8" r="3.5" fill="#38bdf8" stroke="#1e293b" strokeWidth="1.5" />
        </g>
      );
    case 'gamingHeadset':
      return (
        <g>
          <path d="M22 46 C22 14, 78 14, 78 46" fill="none" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />
          <rect x="16" y="39" width="10" height="19" rx="4" fill="#ec4899" stroke="#1e293b" strokeWidth="2" />
          <rect x="74" y="39" width="10" height="19" rx="4" fill="#22d3ee" stroke="#1e293b" strokeWidth="2" />
        </g>
      );
    case 'rocketJet':
      return (
        <g>
          <path d="M18 55 L8 66 L22 68 Z" fill="#f97316" stroke="#7c2d12" strokeWidth="2" />
          <path d="M82 55 L92 66 L78 68 Z" fill="#f97316" stroke="#7c2d12" strokeWidth="2" />
          <path d="M11 67 L7 79 L19 71 Z" fill="#facc15" />
          <path d="M89 67 L93 79 L81 71 Z" fill="#facc15" />
        </g>
      );
    case 'espressoCup':
      return (
        <g transform="translate(68, 56)">
          <rect x="0" y="6" width="16" height="14" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
          <path d="M16 9 C21 9, 21 16, 16 16" fill="none" stroke="#1e293b" strokeWidth="2" />
          <path d="M4 3 C4 -1, 7 -1, 7 -4 M10 3 C10 -1, 13 -1, 13 -4" fill="none" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'goldChain':
      return (
        <g>
          <path d="M32 62 Q50 75 68 62" fill="none" stroke="#facc15" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="50" cy="70" r="5" fill="#fde047" stroke="#854d0e" strokeWidth="2" />
          <text x="50" y="72.5" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#854d0e">$</text>
        </g>
      );
    case 'horns':
      return (
        <g>
          <path d="M31 27 C22 18, 22 9, 28 8 C28 15, 34 19, 39 23 Z" fill="#ef4444" stroke="#450a0a" strokeWidth="2" />
          <path d="M69 27 C78 18, 78 9, 72 8 C72 15, 66 19, 61 23 Z" fill="#ef4444" stroke="#450a0a" strokeWidth="2" />
        </g>
      );
    case 'duckBill':
      return (
        <ellipse cx="50" cy="54" rx="13" ry="6.5" fill="#f97316" stroke="#7c2d12" strokeWidth="2.2" />
      );
    case 'crocSnout':
      return (
        <g>
          <ellipse cx="50" cy="54" rx="17" ry="8" fill={secondary} stroke="#14532d" strokeWidth="2.2" />
          <circle cx="43" cy="51" r="1.8" fill="#14532d" />
          <circle cx="57" cy="51" r="1.8" fill="#14532d" />
        </g>
      );
    case 'toiletSeat':
      return (
        <ellipse cx="50" cy="64" rx="22" ry="9" fill="#ffffff" stroke="#64748b" strokeWidth="2.5" />
      );
    case 'cheeseHoles':
      return (
        <g fill="#d97706" opacity="0.65">
          <circle cx="33" cy="60" r="3.5" />
          <circle cx="67" cy="57" r="4" />
          <circle cx="54" cy="70" r="3" />
        </g>
      );
  }
}

function renderEyes(eyes: EyeStyle): React.ReactNode {
  switch (eyes) {
    case 'googly':
      return (
        <g>
          <circle cx="39" cy="40" r="7.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="61" cy="39" r="8.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="41" cy="41" r="3.4" fill="#0f172a" />
          <circle cx="59" cy="37" r="3.8" fill="#0f172a" />
          <circle cx="42.5" cy="39.5" r="1.2" fill="#ffffff" />
          <circle cx="60.5" cy="35.5" r="1.3" fill="#ffffff" />
        </g>
      );
    case 'derpy':
      return (
        <g>
          <circle cx="38" cy="41" r="7" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="62" cy="40" r="7" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="35" cy="42" r="3.2" fill="#0f172a" />
          <circle cx="65" cy="39" r="3.2" fill="#0f172a" />
        </g>
      );
    case 'angry':
      return (
        <g>
          <circle cx="39" cy="41" r="6.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="61" cy="41" r="6.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="40" cy="42" r="3" fill="#ef4444" />
          <circle cx="60" cy="42" r="3" fill="#ef4444" />
          <line x1="31" y1="32" x2="46" y2="37" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="69" y1="32" x2="54" y2="37" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      );
    case 'laser':
      return (
        <g>
          <circle cx="39" cy="40" r="6.5" fill="#fef2f2" stroke="#0f172a" strokeWidth="2" />
          <circle cx="61" cy="40" r="6.5" fill="#fef2f2" stroke="#0f172a" strokeWidth="2" />
          <circle cx="39" cy="40" r="4" fill="#ef4444" />
          <circle cx="61" cy="40" r="4" fill="#ef4444" />
          <line x1="39" y1="40" x2="25" y2="54" stroke="#ef4444" strokeWidth="2.8" opacity="0.75" />
          <line x1="61" y1="40" x2="75" y2="54" stroke="#ef4444" strokeWidth="2.8" opacity="0.75" />
        </g>
      );
    case 'spiral':
      return (
        <g>
          <circle cx="39" cy="40" r="7" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          <circle cx="61" cy="40" r="7" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          <circle cx="39" cy="40" r="4.2" fill="none" stroke="#9333ea" strokeWidth="1.8" strokeDasharray="4 2" />
          <circle cx="61" cy="40" r="4.2" fill="none" stroke="#9333ea" strokeWidth="1.8" strokeDasharray="4 2" />
          <circle cx="39" cy="40" r="1.8" fill="#0f172a" />
          <circle cx="61" cy="40" r="1.8" fill="#0f172a" />
        </g>
      );
    case 'star':
      return (
        <g fill="#facc15" stroke="#854d0e" strokeWidth="1.5">
          <polygon points="39,32 41,37 46,37 42,41 44,46 39,43 34,46 36,41 32,37 37,37" />
          <polygon points="61,32 63,37 68,37 64,41 66,46 61,43 56,46 58,41 54,37 59,37" />
        </g>
      );
    case 'sleepy':
      return (
        <g stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" fill="none">
          <path d="M33 41 Q39 45 45 41" />
          <path d="M55 41 Q61 45 67 41" />
        </g>
      );
    case 'sunglasses':
      return (
        <g>
          <rect x="28" y="34" width="19" height="12" rx="3" fill="#0f172a" stroke="#f8fafc" strokeWidth="1.5" />
          <rect x="53" y="34" width="19" height="12" rx="3" fill="#0f172a" stroke="#f8fafc" strokeWidth="1.5" />
          <line x1="47" y1="38" x2="53" y2="38" stroke="#0f172a" strokeWidth="3" />
          <line x1="31" y1="37" x2="38" y2="43" stroke="#ffffff" strokeWidth="2" opacity="0.6" />
          <line x1="56" y1="37" x2="63" y2="43" stroke="#ffffff" strokeWidth="2" opacity="0.6" />
        </g>
      );
    case 'void':
      return (
        <g>
          <ellipse cx="39" cy="40" rx="6.5" ry="7.5" fill="#020617" stroke="#c084fc" strokeWidth="2" />
          <ellipse cx="61" cy="40" rx="6.5" ry="7.5" fill="#020617" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="39" cy="40" r="2" fill="#f472b6" />
          <circle cx="61" cy="40" r="2" fill="#facc15" />
        </g>
      );
  }
}

function renderMouth(mouth: MouthStyle): React.ReactNode {
  switch (mouth) {
    case 'blep':
      return (
        <g>
          <path d="M40 57 Q50 63 60 57" fill="none" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M46 59 C46 68, 54 68, 54 59 Z" fill="#fb7185" stroke="#0f172a" strokeWidth="1.8" />
        </g>
      );
    case 'grin':
      return (
        <path
          d="M37 56 Q50 68 63 56 Z"
          fill="#ffffff"
          stroke="#0f172a"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      );
    case 'pog':
      return (
        <ellipse cx="50" cy="60" rx="6.5" ry="8" fill="#450a0a" stroke="#0f172a" strokeWidth="2.4" />
      );
    case 'fangs':
      return (
        <g>
          <path d="M36 57 Q50 64 64 57" fill="none" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round" />
          <polygon points="40,58 43,66 46,59" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
          <polygon points="54,59 57,66 60,58" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
        </g>
      );
    case 'drool':
      return (
        <g>
          <path d="M39 58 Q50 61 61 58" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M55 59 C55 68, 60 68, 59 59 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.3" />
        </g>
      );
    case 'uwu':
      return (
        <path
          d="M41 58 Q45.5 63 50 58 Q54.5 63 59 58"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      );
    case 'scream':
      return (
        <g>
          <ellipse cx="50" cy="61" rx="9" ry="10" fill="#7f1d1d" stroke="#0f172a" strokeWidth="2.4" />
          <ellipse cx="50" cy="66" rx="5" ry="3.5" fill="#fb7185" />
        </g>
      );
    case 'zipper':
      return (
        <g stroke="#0f172a" strokeWidth="2.2">
          <line x1="36" y1="59" x2="64" y2="59" />
          <line x1="41" y1="55" x2="41" y2="63" />
          <line x1="47" y1="55" x2="47" y2="63" />
          <line x1="53" y1="55" x2="53" y2="63" />
          <line x1="59" y1="55" x2="59" y2="63" />
        </g>
      );
  }
}

export const CreatureArt: React.FC<CreatureArtProps> = ({
  visual,
  rarity,
  size = 96,
  className = '',
  animate = true,
  silhouette = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const meta = RARITY_META[rarity];

  const bodyGradientId = `grad_${uid}`;
  const isBoxy =
    visual.body === 'microwave' ||
    visual.body === 'fridge' ||
    visual.body === 'toaster' ||
    visual.body === 'tv';

  const isTall = visual.body === 'fridge' || visual.body === 'banana' || visual.body === 'pickle';

  const renderBodyShape = () => {
    if (visual.body === 'banana') {
      return (
        <path
          d="M44 18 C65 18, 76 38, 69 68 C65 82, 40 85, 31 73 C42 64, 43 44, 34 29 C32 24, 37 18, 44 18 Z"
          fill={`url(#${bodyGradientId})`}
          stroke="#1e293b"
          strokeWidth="3"
        />
      );
    }
    if (visual.body === 'cheese') {
      return (
        <polygon
          points="22,74 50,20 79,74"
          fill={`url(#${bodyGradientId})`}
          stroke="#1e293b"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      );
    }
    if (visual.body === 'toilet') {
      return (
        <g>
          <rect x="27" y="21" width="46" height="28" rx="6" fill={`url(#${bodyGradientId})`} stroke="#1e293b" strokeWidth="3" />
          <path d="M25 50 H75 C75 74, 64 82, 50 82 C36 82, 25 74, 25 50 Z" fill={visual.secondaryColor} stroke="#1e293b" strokeWidth="3" />
        </g>
      );
    }
    if (visual.body === 'shrimp') {
      return (
        <path
          d="M27 65 C22 40, 35 20, 56 22 C74 24, 78 44, 67 60 C60 70, 44 74, 34 74 L24 81 Z"
          fill={`url(#${bodyGradientId})`}
          stroke="#1e293b"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      );
    }
    if (visual.body === 'shark') {
      return (
        <path
          d="M20 55 C24 27, 42 20, 56 22 C72 24, 82 40, 80 62 C76 74, 58 79, 42 78 C29 77, 19 69, 20 55 Z"
          fill={`url(#${bodyGradientId})`}
          stroke="#1e293b"
          strokeWidth="3"
        />
      );
    }
    if (isBoxy) {
      return (
        <rect
          x={isTall ? 27 : 22}
          y={isTall ? 18 : 25}
          width={isTall ? 46 : 56}
          height={isTall ? 63 : 54}
          rx="11"
          fill={`url(#${bodyGradientId})`}
          stroke="#1e293b"
          strokeWidth="3"
        />
      );
    }
    if (isTall) {
      return (
        <rect
          x="30"
          y="20"
          width="40"
          height="60"
          rx="20"
          fill={`url(#${bodyGradientId})`}
          stroke="#1e293b"
          strokeWidth="3"
        />
      );
    }
    return (
      <path
        d="M22 54 C21 29, 36 21, 50 21 C64 21, 79 29, 78 54 C77 73, 66 80, 50 80 C34 80, 23 73, 22 54 Z"
        fill={`url(#${bodyGradientId})`}
        stroke="#1e293b"
        strokeWidth="3"
      />
    );
  };

  return (
    <div
      className={`creature-art-wrap ${animate ? `rarity-anim-${rarity.replace(/\s+/g, '-').toLowerCase()}` : ''} ${className}`}
      style={{
        width: size,
        height: size,
        filter: silhouette ? 'brightness(0) contrast(1.2) opacity(0.35)' : undefined,
      }}
    >
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className="creature-svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bodyGradientId} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor={visual.secondaryColor} />
            <stop offset="48%" stopColor={visual.primaryColor} />
            <stop offset="100%" stopColor={visual.accentColor} />
          </linearGradient>
        </defs>

        {/* Ground shadow for 3D toy lift */}
        <ellipse cx="50" cy="87" rx="26" ry="6" fill="rgba(15, 23, 42, 0.42)" />

        {/* Rarity Aura Ring */}
        {!silhouette && (visual.aura === 'rainbow' || rarity === 'BRAINROT GOD') && (
          <circle
            cx="50"
            cy="52"
            r="43"
            fill="none"
            stroke="#f472b6"
            strokeWidth="3"
            strokeDasharray="8 5"
            opacity="0.85"
          />
        )}
        {!silhouette && visual.aura === 'cosmic' && (
          <circle
            cx="50"
            cy="52"
            r="41"
            fill="none"
            stroke="#c084fc"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            opacity="0.7"
          />
        )}
        {!silhouette && visual.aura === 'gold' && (
          <circle cx="50" cy="52" r="40" fill="rgba(250, 204, 21, 0.16)" stroke="#facc15" strokeWidth="2" />
        )}

        {/* Little cartoon feet */}
        <ellipse cx="38" cy="81" rx="7.5" ry="4.5" fill={visual.accentColor} stroke="#1e293b" strokeWidth="2.2" />
        <ellipse cx="62" cy="81" rx="7.5" ry="4.5" fill={visual.accentColor} stroke="#1e293b" strokeWidth="2.2" />

        {/* Secondary accessory behind/top if present */}
        {visual.secondaryAccessory &&
          renderAccessory(visual.secondaryAccessory, visual.primaryColor, visual.secondaryColor)}

        {/* Main 3D shaded body */}
        {renderBodyShape()}

        {/* Specular cartoon gloss highlight */}
        <ellipse
          cx="37"
          cy="32"
          rx="9"
          ry="4.5"
          transform="rotate(-22 37 32)"
          fill="rgba(255, 255, 255, 0.42)"
        />

        {/* Patterns */}
        {visual.pattern === 'spots' && (
          <g fill={visual.accentColor} opacity="0.38">
            <circle cx="31" cy="65" r="4" />
            <circle cx="69" cy="62" r="4.5" />
            <circle cx="53" cy="73" r="3" />
          </g>
        )}
        {visual.pattern === 'stripes' && (
          <g stroke={visual.accentColor} strokeWidth="3" strokeLinecap="round" opacity="0.45">
            <line x1="26" y1="48" x2="34" y2="50" />
            <line x1="66" y1="50" x2="74" y2="48" />
            <line x1="27" y1="58" x2="34" y2="59" />
            <line x1="66" y1="59" x2="73" y2="58" />
          </g>
        )}
        {visual.pattern === 'glitch' && (
          <g opacity="0.55">
            <rect x="24" y="45" width="12" height="2.5" fill="#22d3ee" />
            <rect x="62" y="54" width="14" height="2.5" fill="#ec4899" />
          </g>
        )}

        {/* Face */}
        {renderEyes(visual.eyes)}
        {renderMouth(visual.mouth)}

        {/* Primary accessory */}
        {renderAccessory(visual.accessory, visual.primaryColor, visual.secondaryColor)}

        {/* Sparkle overlay for high rarities */}
        {!silhouette && meta.sparkleCount >= 4 && (
          <g fill={meta.color}>
            <path d="M16 24 L18 19 L20 24 L25 26 L20 28 L18 33 L16 28 L11 26 Z" opacity="0.85" />
            <path d="M84 22 L85.5 18 L87 22 L91 23.5 L87 25 L85.5 29 L84 25 L80 23.5 Z" opacity="0.85" />
          </g>
        )}
      </svg>
    </div>
  );
};
