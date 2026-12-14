import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

// '2026-12' -> 'Dec' / 'Dec 2026'. The server groups months in UTC, so the
// label is made in UTC too (no month shifting for viewers west of UTC)
const monthLabel = (month, withYear = false) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleString('en', {
    month: 'short',
    ...(withYear && { year: 'numeric' }),
    timeZone: 'UTC',
  });

/**
 * A bar chart of posts published per month. For screen readers the same
 * numbers are in a (visually hidden) table, since the chart is a picture.
 *
 * @param {{ data: Array<{ month: string, count: number }> }} props
 */
function PostsPerMonthChart({ data }) {
  const rows = data.map((d) => ({ ...d, label: monthLabel(d.month) }));

  return (
    <figure>
      <div className="h-64" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
            <Tooltip
              cursor={{ fill: 'var(--color-brand-50)' }}
              labelFormatter={(_, payload) =>
                payload?.[0] ? monthLabel(payload[0].payload.month, true) : ''
              }
              formatter={(value) => [`${value} ${value === 1 ? 'post' : 'posts'}`, 'Published']}
            />
            <Bar dataKey="count" fill="var(--color-brand-600)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <table className="sr-only">
        <caption>Posts published per month</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Posts</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.month}>
              <th scope="row">{monthLabel(d.month, true)}</th>
              <td>{d.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export default PostsPerMonthChart;
