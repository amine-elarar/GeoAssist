function DonutChart({ items, totalLabel = 'interventions' }) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  let cursor = 0;

  const stops = items
    .filter((item) => item.value > 0)
    .map((item) => {
      const start = cursor;
      cursor += (item.value / total) * 100;
      return `${item.color} ${start}% ${cursor}%`;
    })
    .join(', ');

  const background =
    total > 0 ? `conic-gradient(${stops})` : 'conic-gradient(#e8ebef 0 100%)';
  const label = items.map((item) => `${item.label}: ${item.value}`).join(', ');

  return (
    <div className="donut-layout">
      <div
        className="donut-chart"
        style={{ background }}
        role="img"
        aria-label={label}
      >
        <div className="donut-center">
          <strong>{total}</strong>
          <span>{totalLabel}</span>
        </div>
      </div>

      <ul className="chart-legend">
        {items.map((item) => (
          <li key={item.label}>
            <span
              className="chart-legend-dot"
              style={{ background: item.color }}
            />
            <span className="chart-legend-label">{item.label}</span>
            <strong>{item.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BarChart({ items, valueSuffix = '', emptyLabel = 'Aucune donnée.' }) {
  if (items.length === 0) {
    return <div className="chart-empty">{emptyLabel}</div>;
  }

  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <div className="bar-chart">
      {items.map((item) => (
        <div className="bar-chart-row" key={item.label}>
          <div className="bar-chart-label">
            <span title={item.label}>{item.label}</span>
            <strong>
              {item.value}
              {valueSuffix}
            </strong>
          </div>
          <div className="bar-chart-track">
            <span
              style={{
                width: `${(item.value / max) * 100}%`,
                background: item.color || 'var(--lime)',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export { BarChart, DonutChart };
