function Report() {
  const reports = [
    { id: 1, action: "Session Started", time: "10:00 AM" },
    { id: 2, action: "File Accessed", time: "10:15 AM" },
    { id: 3, action: "PC Shutdown", time: "10:30 AM" },
  ];

  return (
    <div className="report">
      <h2>Activity Report</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Action</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((r) => (
            <tr key={r.id}>
              <td>{r.id}</td>
              <td>{r.action}</td>
              <td>{r.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export default Report;
