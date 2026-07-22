import React, { useEffect, useState } from "react";
import { Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement,
  PointElement, LineElement, Tooltip, Legend,
} from "chart.js";
import { adminService } from "../../api/services";
import Spinner from "../../components/common/Spinner";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Tooltip, Legend);

const STATUS_COLORS = {
  BOOKED: "#0dcaf0",
  APPROVED: "#0d6efd",
  PACKED: "#6f42c1",
  OUT_FOR_DELIVERY: "#ffc107",
  DELIVERED: "#198754",
  FAILED: "#dc3545",
  CANCELLED: "#6c757d",
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getDashboard()
      .then(({ data }) => setStats(data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner fullPage />;
  if (!stats) return <div className="container py-5 text-center">Unable to load dashboard.</div>;

  const cards = [
    { label: "Total Customers", value: stats.totalCustomers, icon: "bi-people", color: "primary" },
    { label: "Total Delivery Persons", value: stats.totalAgents, icon: "bi-person-badge", color: "info" },
    { label: "Total Couriers", value: stats.totalCouriers, icon: "bi-box-seam", color: "secondary" },
    { label: "Delivered", value: stats.deliveredCount, icon: "bi-check-circle", color: "success" },
    { label: "Pending / Booked", value: stats.pendingCount, icon: "bi-hourglass-split", color: "warning" },
    { label: "Revenue", value: `₹${stats.totalRevenue}`, icon: "bi-currency-rupee", color: "dark" },
  ];

  const monthlyLabels = stats.monthlyBookings.map(m => m.month);
  const monthlyData = stats.monthlyBookings.map(m => m.count);

  const statusDistribution = stats.statusDistribution || [];
  const statusLabels = statusDistribution.map(s => s.status.replaceAll("_", " "));
  const statusCounts = statusDistribution.map(s => s.count);
  const statusColors = statusDistribution.map(s => STATUS_COLORS[s.status] || "#adb5bd");

  const revenueTrend = stats.revenueTrend || [];
  const revenueLabels = revenueTrend.map(r => r.month);
  const revenueData = revenueTrend.map(r => r.revenue);

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">Admin Dashboard</h2>

      <div className="row g-3 mb-4">
        {cards.map((c) => (
          <div className="col-6 col-md-4 col-lg-2" key={c.label}>
            <div className="card border-0 shadow-sm text-center p-3 h-100">
              <i className={`bi ${c.icon} text-${c.color} fs-2`}></i>
              <h5 className="fw-bold mt-2 mb-0">{c.value}</h5>
              <p className="text-muted small mb-0">{c.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h5 className="mb-3">Monthly Courier Bookings</h5>
              {monthlyData.length > 0 ? (
                <div style={{ height: "260px" }}>
                  <Line
                    data={{
                      labels: monthlyLabels,
                      datasets: [{
                        label: "Bookings", data: monthlyData,
                        borderColor: "#0d6efd", backgroundColor: "rgba(13,110,253,0.15)",
                        tension: 0.3, fill: true, pointRadius: 3,
                      }],
                    }}
                    options={{
                      responsive: true, maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
                    }}
                  />
                </div>
              ) : <p className="text-muted">No booking data yet.</p>}
            </div>
          </div>
        </div>
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h5 className="mb-3">Courier Status Distribution</h5>
              {statusCounts.length > 0 ? (
                <div style={{ height: "260px" }}>
                  <Doughnut
                    data={{
                      labels: statusLabels,
                      datasets: [{ data: statusCounts, backgroundColor: statusColors }],
                    }}
                    options={{
                      responsive: true, maintainAspectRatio: false,
                      plugins: { legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } } },
                    }}
                  />
                </div>
              ) : <p className="text-muted">No courier data yet.</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mt-1">
        <div className="col-lg-8 mx-auto">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="mb-3">Revenue Trend</h5>
              {revenueData.length > 0 ? (
                <div style={{ height: "260px" }}>
                  <Line
                    data={{
                      labels: revenueLabels,
                      datasets: [{
                        label: "Revenue (₹)", data: revenueData,
                        borderColor: "#198754", backgroundColor: "rgba(25,135,84,0.2)",
                        tension: 0.3, fill: true, pointRadius: 3,
                      }],
                    }}
                    options={{
                      responsive: true, maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
                    }}
                  />
                </div>
              ) : <p className="text-muted">No revenue data yet.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
