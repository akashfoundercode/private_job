export default function Loader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] w-full flex-col items-center justify-center gap-3 p-6">
      <div className="pj-loader-stage relative flex flex-col items-center">
        <div className="pj-loader-3d">
          <svg
            viewBox="0 0 200 200"
            className="h-32 w-32 drop-shadow-[0_14px_22px_rgba(128,0,32,0.24)] sm:h-36 sm:w-36"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="pjMaroon" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#c80032" />
                <stop offset="55%" stopColor="#800020" />
                <stop offset="100%" stopColor="#4a0012" />
              </linearGradient>
              <linearGradient id="pjGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffe57f" />
                <stop offset="55%" stopColor="#ffc107" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
              <radialGradient id="pjHead" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#e11d48" />
                <stop offset="100%" stopColor="#6b001a" />
              </radialGradient>
              <linearGradient id="pjStarLight" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fffbeb" />
                <stop offset="50%" stopColor="#fde047" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
              <linearGradient id="pjStarDark" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
              <radialGradient id="pjStarGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fde047" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
              <mask id="pjRingMask">
                <path
                  className="pj-ring-sweep"
                  d="M 28 134 A 80 80 0 0 1 124 30"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
                <path
                  className="pj-ring-sweep"
                  d="M 66 178 Q 202 174 172 62"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="22"
                  strokeLinecap="round"
                />
              </mask>
            </defs>

            <g transform="translate(100,100) scale(1.15) translate(-100,-100)">
              {/* Step 1: Seamless Golden Hand (Unified Thumb + Palm + Index Finger, No Gap) */}
              <g className="pj-seq-hand">
                <path
                  d="M 50 147 C 52 130, 65 120, 81 121 C 89 121, 94 125, 93 130 C 92 134, 87 136, 82 137 C 99 139, 122 131, 143 121 C 147 119, 150 123, 146 127 C 132 140, 106 158, 74 157 C 60 156, 50 153, 50 147 Z"
                  fill="url(#pjGold)"
                  stroke="#b45309"
                  strokeWidth="0.9"
                  strokeLinejoin="round"
                />
                {/* Glossy Highlights */}
                <path
                  d="M 57 137 C 63 127, 74 124, 85 126 M 94 141 C 111 138, 128 130, 140 123"
                  fill="none"
                  stroke="#fffbe6"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.85"
                />
              </g>

              {/* Step 2: 3 Rising Growth Graph Bars (Cleanly above the hand) */}
              <rect className="pj-seq-bar1" x="106" y="95" width="8" height="18" rx="2" fill="url(#pjMaroon)" />
              <rect className="pj-seq-bar2" x="117" y="85" width="8" height="28" rx="2" fill="url(#pjGold)" />
              <rect className="pj-seq-bar3" x="128" y="73" width="8" height="40" rx="2" fill="url(#pjGold)" />

              {/* Step 3: Rising Person (Admi) with Clear Gap Between Head & Arms */}
              <g className="pj-seq-person">
                <circle cx="85" cy="59" r="8" fill="url(#pjHead)" />
                <path
                  d="M 65 69 Q 85 88 115 65 Q 98 89 92 110 L 78 110 Q 79 89 65 69 Z"
                  fill="url(#pjMaroon)"
                />
              </g>

              {/* Step 4a: 3D Faceted Golden Star */}
              <g className="pj-seq-star">
                {/* 10 Beveled 3D Facets */}
                <polygon points="126,50 126,37 129.2,45.6" fill="url(#pjStarLight)" />
                <polygon points="126,50 129.2,45.6 138.4,46" fill="url(#pjStarDark)" />
                <polygon points="126,50 138.4,46 131.1,51.7" fill="url(#pjStarLight)" />
                <polygon points="126,50 131.1,51.7 133.6,60.5" fill="url(#pjStarDark)" />
                <polygon points="126,50 133.6,60.5 126,55.4" fill="url(#pjStarDark)" />
                <polygon points="126,50 126,55.4 118.4,60.5" fill="url(#pjStarLight)" />
                <polygon points="126,50 118.4,60.5 120.9,51.7" fill="url(#pjStarDark)" />
                <polygon points="126,50 120.9,51.7 113.6,46" fill="url(#pjStarLight)" />
                <polygon points="126,50 113.6,46 122.8,45.6" fill="url(#pjStarDark)" />
                <polygon points="126,50 122.8,45.6 126,37" fill="url(#pjStarLight)" />
              </g>
            </g>

            {/* Step 4b: Sleek Tapered Crescent Lines Sweeping Together to the Star */}
            <g mask="url(#pjRingMask)">
              <path
                d="M 28 134 A 82 82 0 0 1 124 30 A 76 76 0 0 0 28 134 Z"
                fill="url(#pjMaroon)"
              />
              <path
                d="M 66 178 Q 206 178 172 62 Q 196 170 66 178 Z"
                fill="url(#pjGold)"
              />
            </g>
          </svg>
        </div>

        {/* 3D Floor Shadow */}
        <div className="pj-loader-shadow mt-1 h-2.5 w-20 rounded-full bg-primary/25 blur-[4px]" />
      </div>

      {/* Brand Wordmark */}
      <div className="text-center">
        <p className="text-xl font-extrabold tracking-tight">
          <span className="text-primary">Private</span>
          <span className="text-[#e69d00]">Job</span>
        </p>
        <p className="mt-0.5 text-xs font-semibold text-primary/80">आपकी नौकरी, हमारा प्रयास।</p>
        <p className="mt-1 animate-pulse text-xs font-medium text-muted">{label}</p>
      </div>
    </div>
  );
}
