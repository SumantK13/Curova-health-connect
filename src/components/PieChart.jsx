function PieChart({ data, colors, size = 200 }) {
    const total = data.reduce((acc, d) => acc + d.value, 0);
    let cumulative = 0;
    const gradient = data
      .map((d, i) => {
        const start = (cumulative / total) * 360;
        cumulative += d.value;
        const end = (cumulative / total) * 360;
        return `${colors[i % colors.length]} ${start}deg ${end}deg`;
      })
      .join(", ");
  
    return (
      <div className="flex flex-col items-center">
        <div
          className="rounded-full relative"
          style={{
            width: size,
            height: size,
            background: `conic-gradient(${gradient})`,
          }}
        >
          <div
            className="absolute inset-6 bg-gray-50 rounded-full"
            style={{ top: "25%", left: "25%", right: "25%", bottom: "25%" }}
          />
        </div>
        <div className="mt-4 space-y-1">
          {data.map((d, i) => (
            <div key={i} className="flex items-center text-sm text-gray-700">
              <span
                className="w-3 h-3 rounded-full mr-2"
                style={{ backgroundColor: colors[i % colors.length] }}
              />
              {d.label} — {d.value}
            </div>
          ))}
        </div>
      </div>
    );
  }
  
  export default PieChart;
  