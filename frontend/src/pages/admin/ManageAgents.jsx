import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { adminService } from "../../api/services";
import Spinner from "../../components/common/Spinner";
import PaginationBar from "../../components/common/PaginationBar";

const availabilityColors = { AVAILABLE: "success", BUSY: "warning", OFFLINE: "secondary" };

const ManageAgents = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const load = (p) => {
    setLoading(true);
    adminService.getAgents({ page: p, size: 8 })
      .then(({ data }) => {
        setAgents(data.data.content);
        setTotalPages(data.data.totalPages);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(page); }, [page]);

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this delivery person?")) return;
    try {
      await adminService.deleteAgent(id);
      toast.success("Delivery person removed");
      load(page);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to remove delivery person");
    }
  };

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">Manage Delivery Persons</h2>
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          {loading ? <Spinner /> : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Name</th><th>Email</th><th>Phone</th>
                    <th>Registration Message</th><th>Assigned Couriers</th>
                    <th>Availability</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {agents.length === 0 && <tr><td colSpan="7" className="text-center text-muted py-3">No delivery persons found.</td></tr>}
                  {agents.map((a) => (
                    <tr key={a.id}>
                      <td>{a.fullName}</td>
                      <td>{a.email}</td>
                      <td>{a.phone}</td>
                      <td className="small text-muted" style={{ maxWidth: 220 }}>{a.registrationMessage || "-"}</td>
                      <td className="text-center">
                        <span className="badge bg-primary-subtle text-primary border">{a.assignedCourierCount ?? 0}</span>
                      </td>
                      <td><span className={`badge bg-${availabilityColors[a.availability] || "secondary"}`}>{a.availability}</span></td>
                      <td className="d-flex gap-2">
                        <Link to="/admin/couriers" className="btn btn-sm btn-outline-primary" title="Assign a courier to this delivery person">
                          Assign Courier
                        </Link>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(a.id)}>
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <PaginationBar page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>
    </div>
  );
};

export default ManageAgents;
