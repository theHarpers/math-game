export default function SvgCat({ mood = "idle", action = "idle", preview = false }) {
  const cls = `pet cat-svg mood-${mood} action-${action}${preview ? " preview" : ""}`;

  return (
    <div className={cls} aria-hidden="true">
      <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        {/* Tail — curled around to the left */}
        <g className="cat-tail">
          <path d="M52 148 Q24 138 18 156 Q14 170 30 178 Q42 182 52 174"
            fill="none" stroke="#8b6914" strokeWidth="8" strokeLinecap="round" />
          <path d="M52 148 Q24 138 18 156 Q14 170 30 178 Q42 182 52 174"
            fill="none" stroke="#c49a2a" strokeWidth="5" strokeLinecap="round" />
        </g>

        {/* Back paws peeking out */}
        <ellipse cx="76" cy="184" rx="18" ry="9" fill="#8b6914" />
        <ellipse cx="138" cy="184" rx="18" ry="9" fill="#8b6914" />

        {/* Body — sitting upright, warm brown tabby */}
        <ellipse cx="108" cy="150" rx="50" ry="36" fill="#c49a2a" />
        {/* Lighter chest/belly */}
        <ellipse cx="108" cy="146" rx="36" ry="26" fill="#e0c070" />
        <ellipse cx="108" cy="154" rx="22" ry="14" fill="#f0e0c0" />

        {/* Subtle body tabby stripes */}
        <path d="M64 152 Q68 144 74 152" fill="none" stroke="#9a7020" strokeWidth="3" strokeLinecap="round" />
        <path d="M70 158 Q74 150 80 158" fill="none" stroke="#9a7020" strokeWidth="3" strokeLinecap="round" />
        <path d="M138 152 Q142 144 148 152" fill="none" stroke="#9a7020" strokeWidth="3" strokeLinecap="round" />
        <path d="M134 158 Q138 150 144 158" fill="none" stroke="#9a7020" strokeWidth="3" strokeLinecap="round" />

        {/* Front paws — together in front */}
        <ellipse cx="96" cy="180" rx="12" ry="8" fill="#c49a2a" />
        <ellipse cx="120" cy="180" rx="12" ry="8" fill="#c49a2a" />
        {/* Paw toe lines */}
        <line x1="88" y1="178" x2="88" y2="184" stroke="#9a7020" strokeWidth="1.2" />
        <line x1="94" y1="180" x2="94" y2="185" stroke="#9a7020" strokeWidth="1.2" />
        <line x1="114" y1="180" x2="114" y2="185" stroke="#9a7020" strokeWidth="1.2" />
        <line x1="120" y1="180" x2="120" y2="185" stroke="#9a7020" strokeWidth="1.2" />

        {/* Head */}
        <g className="cat-head">
          {/* Ears — medium triangles with pink inner */}
          <path d="M54 96 L46 36 L82 70 Z" fill="#8b6914" />
          <path d="M56 92 L52 44 L78 72 Z" fill="#e8a0a0" />
          <path d="M128 70 L164 36 L156 96 Z" fill="#8b6914" />
          <path d="M130 72 L160 44 L152 92 Z" fill="#e8a0a0" />

          {/* Head shape — slightly rounded, natural cat proportions */}
          <ellipse cx="105" cy="102" rx="45" ry="42" fill="#c49a2a" />

          {/* Forehead tabby M-stripes */}
          <path d="M82 60 L88 70" stroke="#9a7020" strokeWidth="3" strokeLinecap="round" />
          <path d="M92 58 L100 68" stroke="#9a7020" strokeWidth="3" strokeLinecap="round" />
          <path d="M105 56 L105 66" stroke="#9a7020" strokeWidth="3" strokeLinecap="round" />
          <path d="M118 58 L110 68" stroke="#9a7020" strokeWidth="3" strokeLinecap="round" />
          <path d="M128 60 L122 70" stroke="#9a7020" strokeWidth="3" strokeLinecap="round" />

          {/* Cheek fur tufts */}
          <path d="M62 104 L56 100 L60 108" fill="#c49a2a" stroke="#9a7020" strokeWidth="1" />
          <path d="M148 104 L154 100 L150 108" fill="#c49a2a" stroke="#9a7020" strokeWidth="1" />

          {/* Eyes — large, round, friendly brown eyes with round pupils */}
          <ellipse cx="83" cy="100" rx="10" ry="10" fill="#3d2b1f" />
          <ellipse cx="127" cy="100" rx="10" ry="10" fill="#3d2b1f" />
          {/* Iris — warm amber */}
          <ellipse cx="83" cy="100" rx="7.5" ry="7.5" fill="#c89030" />
          <ellipse cx="127" cy="100" rx="7.5" ry="7.5" fill="#c89030" />
          {/* Inner iris highlight */}
          <ellipse cx="83" cy="100" rx="6" ry="6" fill="#e0a840" />
          <ellipse cx="127" cy="100" rx="6" ry="6" fill="#e0a840" />
          {/* Round pupils — friendly, not slit */}
          <circle cx="83" cy="100" r="4" fill="#1a0e00" />
          <circle cx="127" cy="100" r="4" fill="#1a0e00" />
          {/* Eye highlights for life */}
          <circle cx="81" cy="97" r="2.5" fill="#fff" opacity="0.9" />
          <circle cx="86" cy="102" r="1.2" fill="#fff" opacity="0.5" />
          <circle cx="125" cy="97" r="2.5" fill="#fff" opacity="0.9" />
          <circle cx="130" cy="102" r="1.2" fill="#fff" opacity="0.5" />

          {/* Nose — small pink triangle */}
          <path d="M101 114 L105 110 L109 114 Z" fill="#e89898" />

          {/* Mouth — gentle smile */}
          <path d="M93 120 Q98 126 105 124 Q112 126 117 120" fill="none" stroke="#8b6914" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="105" y1="114" x2="105" y2="120" stroke="#8b6914" strokeWidth="1.3" />

          {/* Whiskers */}
          <line x1="46" y1="106" x2="72" y2="112" stroke="#c0a878" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
          <line x1="44" y1="114" x2="70" y2="116" stroke="#c0a878" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
          <line x1="138" y1="112" x2="164" y2="106" stroke="#c0a878" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
          <line x1="140" y1="116" x2="166" y2="114" stroke="#c0a878" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
        </g>
      </svg>
    </div>
  );
}
