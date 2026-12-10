import './BrandMark.css';

function BrandMark({ subtitle = 'Terrain & géolocalisation', size = 'md' }) {
  const iconSize = size === 'sm' ? 20 : 22;

  return (
    <div className={`brand-mark brand-mark--${size}`}>
      <div className="brand-logo" aria-hidden="true">
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z" />
          <circle cx="12" cy="11" r="2.2" />
        </svg>
      </div>
      <div>
        <div className="brand-name">GeoAssist</div>
        <div className="brand-sub">{subtitle}</div>
      </div>
    </div>
  );
}

export default BrandMark;
