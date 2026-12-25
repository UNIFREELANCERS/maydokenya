"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type ChartProps = {
  revenue: Array<{ label: string; revenue: number; previous: number }>;
  expenses: Array<{ name: string; value: number }>;
};

const colors = ["#D10B60", "#F28BB7", "#55A4A8", "#7C7C87", "#B08AA2"];

export function AdminOverviewCharts({ revenue, expenses }: ChartProps) {
  return (
    <div className="admin-chart-grid">
      <section className="admin-chart-panel admin-revenue-panel">
        <div className="admin-panel-heading">
          <div><p>Revenue overview</p><h2>Collected sales</h2></div>
        </div>
        {revenue.every((item) => item.revenue === 0 && item.previous === 0) ? (
          <p className="admin-empty-state">Revenue analytics will populate after successful payments.</p>
        ) : (
          <div className="admin-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenue}>
                <defs>
                  <linearGradient id="maydoRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D10B60" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#D10B60" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--admin-chart-grid)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" stroke="var(--admin-chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--admin-chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "var(--admin-tooltip-bg)", border: "1px solid var(--admin-tooltip-border)", borderRadius: 6, color: "var(--admin-tooltip-text)" }} />
                <Area type="monotone" dataKey="revenue" stroke="#D10B60" strokeWidth={2.5} fill="url(#maydoRevenue)" />
                <Area type="monotone" dataKey="previous" stroke="var(--admin-chart-previous)" strokeWidth={1} fill="transparent" strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="admin-chart-panel admin-expense-panel">
        <div className="admin-panel-heading">
          <div><p>Expense breakdown</p><h2>Recorded costs</h2></div>
        </div>
        {expenses.every((item) => item.value === 0) ? (
          <p className="admin-empty-state">No expenses have been recorded.</p>
        ) : (
          <div className="admin-donut">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={expenses} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={3}>
                  {expenses.map((item, index) => <Cell key={item.name} fill={colors[index % colors.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--admin-tooltip-bg)", border: "1px solid var(--admin-tooltip-border)", borderRadius: 6, color: "var(--admin-tooltip-text)" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="admin-chart-panel admin-cashflow-panel">
        <div className="admin-panel-heading">
          <div><p>Cash flow</p><h2>Payments and expenses</h2></div>
        </div>
        <div className="admin-chart admin-bar-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenue}>
              <CartesianGrid stroke="var(--admin-chart-grid)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" stroke="var(--admin-chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--admin-chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "var(--admin-tooltip-bg)", border: "1px solid var(--admin-tooltip-border)", borderRadius: 6, color: "var(--admin-tooltip-text)" }} />
              <Bar dataKey="revenue" fill="#D10B60" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
