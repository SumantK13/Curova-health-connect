function RecentTable({ rows }) {
  return (
    <div className="bg-white rounded-lg shadow border border-gray-100 overflow-hidden">
      <div className="px-5 py-3 border-b border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900">Recent Inventory Updates</h3>
        <p className="text-xs text-gray-500 mt-1">Latest pharmacy stock changes made by admins</p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-5 py-3 text-xs font-medium text-gray-500">Time</th>
              <th className="px-5 py-3 text-xs font-medium text-gray-500">Item</th>
              <th className="px-5 py-3 text-xs font-medium text-gray-500">Change</th>
              <th className="px-5 py-3 text-xs font-medium text-gray-500">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={idx} className="border-t border-gray-100">
                <td className="px-5 py-3 text-sm text-gray-700">{r.time}</td>
                <td className="px-5 py-3 text-sm text-gray-700">{r.item}</td>
                <td className="px-5 py-3 text-sm text-gray-700">{r.change}</td>
                <td className="px-5 py-3 text-sm">
                  <span className={`px-2 py-1 rounded text-xs ${r.status === 'Completed' ? 'bg-green-100 text-green-700' : r.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'}`}>
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default RecentTable;


