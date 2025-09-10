import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function PieChartTemplate({ pieData, pieLabel, colors = [] }) {
  const RADIAN = Math.PI / 180;

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, value}) => {
    if (!value || value === 0) return null; // Don't render label if value is 0

    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-(midAngle ?? 0) * RADIAN);
    const y = cy + radius * Math.sin(-(midAngle ?? 0) * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={16}
        fontWeight="bold"
      >
        {value}
      </text>
    );
  };

  return (
    <div className="bg-white shadow-md p-3 rounded-2xl w-full flex flex-col" style={{ height:"28vh"}}>
      <h3 className="text-md md:text-lg mb-2 pt-4 md:pt-4 text-center">{pieLabel}</h3>
      {pieData.every((d) => d.value === 0) ? (
        <div className="flex flex-1 text-center px-14 text-sm md:text-md items-center justify-center text-gray-500 italic">
          Aucun accident enregistré pour cette période
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius="80%"
              labelLine={false}
              label={renderCustomizedLabel}
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend verticalAlign="bottom" height={36} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
