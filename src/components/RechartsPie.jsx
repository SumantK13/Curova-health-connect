import { ResponsiveContainer, PieChart as RCChart, Pie, Cell, Tooltip, Legend } from 'recharts';

function RechartsPie({ data, colors }) {
  return (
    <div className="w-full" style={{ height: 260 }}>
      <ResponsiveContainer width="100%" height="100%">
        <RCChart>
          <Pie dataKey="value" data={data} outerRadius={90} label>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </RCChart>
      </ResponsiveContainer>
    </div>
  );
}

export default RechartsPie;


