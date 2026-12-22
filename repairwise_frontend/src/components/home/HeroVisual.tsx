import { Camera, Leaf, ScanLine, Sparkles, Wrench } from "lucide-react";

export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]" aria-hidden="true">
      <div className="relative min-h-[470px] overflow-hidden rounded-[32px] bg-forest-950 shadow-[0_36px_80px_-32px_rgba(10,33,24,0.65)] ring-1 ring-forest-900/60 sm:min-h-[540px]">
        {/* Ambient depth */}
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_78%_0%,rgba(64,128,94,0.5),transparent_55%),radial-gradient(90%_70%_at_10%_100%,rgba(208,236,122,0.16),transparent_60%)]" />
        <div className="rw-hero-grid absolute inset-0" />
        <div className="absolute -left-16 top-1/3 h-48 w-48 rounded-full bg-emerald-400/10 blur-3xl" />

        {/* Organic rings */}
        <div className="absolute -right-24 top-1/2 h-[360px] w-[360px] -translate-y-1/2 rounded-full border border-white/[0.07]" />
        <div className="absolute -right-12 top-1/2 h-[250px] w-[250px] -translate-y-1/2 rounded-full border border-lime-200/[0.09]" />

        {/* Top right label */}
        <div className="absolute right-4 top-5 z-20 hidden items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-[11px] font-medium text-white/85 backdrop-blur-sm sm:flex">
          <Camera size={12} strokeWidth={2.2} className="text-lime-300" />
          Photo in. Plan out.
        </div>

        {/* Phone with a cracked screen */}
        <div className="absolute left-1/2 top-1/2 z-10 w-[42%] min-w-[150px] max-w-[214px] -translate-x-1/2 -translate-y-[46%] rotate-[-7deg]">
          <div className="relative">
            <div className="absolute -inset-1.5 rounded-[2.8rem] bg-lime-300/20 blur-xl" />
            <div className="relative rounded-[2.5rem] border border-white/20 bg-[#06110c] p-[6px] shadow-[0_38px_70px_-18px_rgba(0,0,0,0.8)]">
              <div className="relative aspect-[9/18.3] overflow-hidden rounded-[2.05rem] bg-forest-950">
                <svg viewBox="0 0 200 406" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                  <defs>
                    <linearGradient id="rw-screen" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#2D5C47" />
                      <stop offset="46%" stopColor="#163C2D" />
                      <stop offset="100%" stopColor="#0A2118" />
                    </linearGradient>
                    <radialGradient id="rw-screen-glow" cx="72%" cy="18%" r="60%">
                      <stop offset="0%" stopColor="#9BD3B4" stopOpacity="0.5" />
                      <stop offset="100%" stopColor="#9BD3B4" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="rw-leaf-shape" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#D0EC7A" stopOpacity="0.34" />
                      <stop offset="100%" stopColor="#40805E" stopOpacity="0.05" />
                    </linearGradient>
                  </defs>

                  <rect width="200" height="406" fill="url(#rw-screen)" />
                  <rect width="200" height="406" fill="url(#rw-screen-glow)" />

                  {/* Screen wallpaper: abstract leaf forms */}
                  <path
                    d="M158 210 C102 226 72 278 66 368 C142 352 178 298 158 210 Z"
                    fill="url(#rw-leaf-shape)"
                  />
                  <path
                    d="M70 36 C118 52 142 92 146 138 C100 126 74 94 70 36 Z"
                    fill="url(#rw-leaf-shape)"
                    opacity="0.7"
                  />
                  <path
                    d="M152 214 C118 262 92 314 68 366"
                    fill="none"
                    stroke="rgba(208,236,122,0.35)"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M76 44 C98 72 118 104 142 134"
                    fill="none"
                    stroke="rgba(208,236,122,0.25)"
                    strokeWidth="1"
                  />

                  {/* Cracked glass */}
                  <g fill="none" stroke="#F3F8F0" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M62 112 L82 142 L70 172 L92 196 L82 230 L100 258 L92 292" strokeWidth="1.9" opacity="0.92" />
                    <path d="M82 142 L114 128 L138 142" strokeWidth="1.35" opacity="0.72" />
                    <path d="M82 142 L44 154 L22 150" strokeWidth="1.2" opacity="0.6" />
                    <path d="M70 172 L44 186 L30 208" strokeWidth="1.35" opacity="0.7" />
                    <path d="M70 172 L94 164 L112 176" strokeWidth="1.05" opacity="0.65" />
                    <path d="M92 196 L122 202 L146 190" strokeWidth="1.3" opacity="0.68" />
                    <path d="M92 196 L72 214 L54 216" strokeWidth="1" opacity="0.55" />
                    <path d="M82 230 L58 244 L42 268" strokeWidth="1.2" opacity="0.62" />
                    <path d="M82 230 L106 240 L116 264" strokeWidth="1" opacity="0.55" />
                    <path d="M100 258 L76 280 L64 308" strokeWidth="1.15" opacity="0.55" />
                    <path d="M100 258 L126 270 L140 296" strokeWidth="1" opacity="0.45" />
                    <path d="M62 112 L46 104 L32 112" strokeWidth="1" opacity="0.55" />
                    <path d="M114 128 L124 104 L120 86" strokeWidth="1" opacity="0.5" />
                  </g>
                  {/* Small shard highlights */}
                  <g fill="#F3F8F0" opacity="0.65">
                    <path d="M78 146 L86 139 L86 151 Z" />
                    <path d="M94 198 L101 193 L100 204 Z" />
                    <path d="M66 173 L72 167 L73 178 Z" />
                    <circle cx="120" cy="130" r="1.3" />
                    <circle cx="52" cy="240" r="1.1" />
                  </g>
                </svg>

                {/* Punch-hole camera */}
                <div className="absolute left-1/2 top-2.5 h-[7px] w-[54px] -translate-x-1/2 rounded-full bg-[#040B08] ring-1 ring-white/10" />

                {/* Animated scan beam */}
                <div className="rw-scan-line absolute inset-x-2 top-[34%] z-10 h-px bg-lime-300 shadow-[0_0_20px_6px_rgba(208,236,122,0.5)]">
                  <div className="absolute inset-x-0 -top-8 h-8 bg-gradient-to-t from-lime-300/25 to-transparent" />
                </div>

                {/* Scan reticle */}
                <div className="absolute left-1/2 top-[34%] z-10 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-xl border border-lime-200/50">
                  <span className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime-200" />
                </div>
              </div>
            </div>

            {/* Scanner corner brackets */}
            <div className="pointer-events-none absolute -inset-5">
              <span className="absolute left-0 top-0 h-6 w-6 rounded-tl-xl border-l-2 border-t-2 border-lime-300/60" />
              <span className="absolute right-0 top-0 h-6 w-6 rounded-tr-xl border-r-2 border-t-2 border-lime-300/60" />
              <span className="absolute bottom-0 left-0 h-6 w-6 rounded-bl-xl border-b-2 border-l-2 border-lime-300/60" />
              <span className="absolute bottom-0 right-0 h-6 w-6 rounded-br-xl border-b-2 border-r-2 border-lime-300/60" />
            </div>
          </div>
        </div>

        {/* Shadow under the phone */}
        <div className="absolute bottom-10 left-1/2 h-8 w-56 -translate-x-1/2 rounded-[100%] bg-black/35 blur-2xl" />

        {/* Floating: index card */}
        <div className="rw-float absolute left-3 top-4 z-20 w-[170px] rounded-2xl border border-white/40 bg-white/95 p-3 shadow-[0_20px_45px_-18px_rgba(0,0,0,0.55)] backdrop-blur sm:left-6 sm:top-7 sm:w-[198px] sm:p-3.5">
          <div className="flex items-center gap-3">
            <div className="relative grid h-11 w-11 shrink-0 place-items-center">
              <svg viewBox="0 0 44 44" className="absolute inset-0 h-full w-full -rotate-90">
                <circle cx="22" cy="22" r="18" fill="none" stroke="#E6ECE7" strokeWidth="4" />
                <circle
                  cx="22"
                  cy="22"
                  r="18"
                  fill="none"
                  stroke="#2E9B6B"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray="113"
                  strokeDashoffset="30"
                />
              </svg>
              <Leaf size={15} className="text-forest-700" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-ink-faint">Repairability Index</p>
              <p className="mt-0.5 text-[13px] font-bold leading-tight text-forest-950">A clear 0–100 score</p>
            </div>
          </div>
        </div>

        {/* Floating: workflow card */}
        <div className="rw-float-delayed absolute bottom-4 right-3 z-20 w-[176px] rounded-2xl border border-white/40 bg-white/95 p-3.5 shadow-[0_20px_45px_-18px_rgba(0,0,0,0.55)] backdrop-blur sm:bottom-7 sm:right-6 sm:w-[212px] sm:p-4">
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-ink-faint">From photo to fix</p>
          <div className="mt-3 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-forest-50 text-forest-700">
                <ScanLine size={13} strokeWidth={2.1} />
              </span>
              <span className="text-[12px] font-semibold text-ink-soft">Scan visible damage</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-lime-100 text-forest-800">
                <Sparkles size={13} strokeWidth={2.1} />
              </span>
              <span className="text-[12px] font-semibold text-ink-soft">Get a repair plan</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                <Wrench size={13} strokeWidth={2.1} />
              </span>
              <span className="text-[12px] font-semibold text-ink-soft">Find parts &amp; experts</span>
            </div>
          </div>
        </div>

        {/* Small leaf mark */}
        <div className="absolute right-5 top-[38%] z-20 hidden h-10 w-10 rotate-12 items-center justify-center rounded-2xl border border-lime-200/20 bg-lime-300/10 text-lime-300 backdrop-blur-sm md:flex">
          <Leaf size={17} strokeWidth={1.9} />
        </div>
      </div>
    </div>
  );
}
