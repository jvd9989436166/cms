import React, { useEffect, useState } from "react";
import { adminService } from "../../api/services";
import Spinner from "../../components/common/Spinner";
import StatusBadge from "../../components/common/StatusBadge";

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [couriers, setCouriers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      adminService.getDashboard(),
      adminService.getAllCouriers({ page: 0, size: 20, sortBy: "createdAt", direction: "desc" }),
    ]).then(([statsRes, couriersRes]) => {
      setStats(statsRes.data.data);
      setCouriers(couriersRes.data.data.content);
    }).finally(() => setLoading(false));
  }, []);

  const handleExportCsv = () => {
    const header = ["Tracking Number", "Customer", "Receiver", "Status", "Weight (kg)", "Cost (INR)", "Booked On"];
    const rows = couriers.map(c => [
      c.trackingNumber, c.customerName, c.receiverName, c.status, c.weightKg, c.shippingCost,
      new Date(c.createdAt).toLocaleDateString(),
    ]);
    const csvContent = [header, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "courier_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return <Spinner fullPage />;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <h2 className="fw-bold mb-0">Reports</h2>
        <button className="btn btn-primary" onClick={handleExportCsv}>
          <i className="bi bi-download me-1"></i>Export CSV
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm text-center p-3">
            <h4 className="fw-bold">{stats.totalCouriers}</h4>
            <p className="text-muted mb-0">Total Shipments</p>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm text-center p-3">
            <h4 className="fw-bold text-success">{stats.deliveredCount}</h4>
            <p className="text-muted mb-0">Delivered</p>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm text-center p-3">
            <h4 className="fw-bold text-danger">{stats.failedCount}</h4>
            <p className="text-muted mb-0">Failed</p>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm text-center p-3">
            <h4 className="fw-bold text-primary">₹{stats.totalRevenue}</h4>
            <p className="text-muted mb-0">Total Revenue</p>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <h5 className="mb-3">Recent Shipment Report</h5>
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr><th>Tracking No.</th><th>Customer</th><th>Receiver</th><th>Status</th><th>Weight</th><th>Cost</th><th>Booked On</th></tr>
              </thead>
              <tbody>
                {couriers.map((c) => (
                  <tr key={c.id}>
                    <td>{c.trackingNumber}</td>
                    <td>{c.customerName}</td>
                    <td>{c.receiverName}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>{c.weightKg} kg</td>
                    <td>₹{c.shippingCost}</td>
                    <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
