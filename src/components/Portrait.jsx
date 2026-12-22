import React from 'react';

export default function Portrait({ hero }) {
  const src = `${process.env.PUBLIC_URL}/${hero.imageUrl}`;
  return (
    <div className="portrait">
      <svg aria-hidden="true" focusable="false" className="arch" viewBox="0 0 500 550" fill="none">
        <defs>
          <path id="arch-shape" d="M38 550V271C38 152 125 98 250 32C375 98 462 152 462 271V550Z" />
          <clipPath id="alcove"><use href="#arch-shape" /></clipPath>
          <linearGradient id="stone" x2=".18" y2="1">
            <stop stopColor="#a9dbd3" />
            <stop offset=".65" stopColor="#409e99" />
            <stop offset="1" stopColor="#166a72" />
          </linearGradient>
          <g id="inlay">
            <path id="petal" d="M0-114 25-61 0-24-25-61Z M0-114 0-24 M0-114 47-114 81-81 25-61" />
            {[45, 90, 135, 180, 225, 270, 315].map((a) =>
              <use key={a} href="#petal" transform={`rotate(${a})`} />
            )}
          </g>
        </defs>
        <use href="#arch-shape" fill="url(#stone)" />
        <g clipPath="url(#alcove)" stroke="white" strokeOpacity=".22" strokeWidth="1">
          <use href="#inlay" x="38" y="257" />
          <use href="#inlay" x="462" y="257" />
        </g>
        <use href="#arch-shape" transform="translate(-16 -19) scale(1.064)" stroke="#559994" strokeWidth="1.5" />
        <use href="#arch-shape" transform="translate(-8 -10) scale(1.032)" stroke="#b99a62" />
        <path d="M250 5 258 17 250 29 242 17Z" fill="#ac8955" stroke="#edf6f5" strokeWidth="3" />
      </svg>
      <picture>
        <source
          srcSet={`${src.replace('-960.webp', '-480.webp')} 480w, ${src} 960w`}
          sizes="(min-width: 1100px) 480px, (min-width: 800px) 42vw, 260px"
          type="image/webp"
        />
        <img src={src} alt={hero.imageAlt} width="960" height="1280" fetchPriority="high" />
      </picture>
    </div>
  );
}
