export default function SizeGrid({ sizes, selectedSize, onSelectSize }) {
  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '10px',
        }}
      >
        <span className="form-label">Select Size (EU)</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          True to size
        </span>
      </div>
      <div className="size-grid" role="radiogroup" aria-label="Shoe size">
        {sizes.map((size) => {
          const isSelected = selectedSize === size;
          return (
            <button
              key={size}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`size-btn ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectSize(size)}
            >
              EU {size}
            </button>
          );
        })}
      </div>
    </div>
  );
}
