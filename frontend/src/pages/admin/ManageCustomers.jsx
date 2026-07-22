import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { adminService } from "../../api/services";
import Spinner from "../../components/common/Spinner";
import PaginationBar from "../../components/common/PaginationBar";

const ManageCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const load = (p) => {
    setLoading(true);
    adminService.getCustomers({ page: p, size: 8 })
      .then(({ data }) => {
        setCustomers(data.data.content);
        setTotalPages(data.data.totalPages);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(page); }, [page]);

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this customer? This cannot be undone.")) return;
    try {
      await adminService.deleteCustomer(id);
      toast.success("Customer removed");
      load(page);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to remove customer");
    }
  };

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">Manage Customers</h2>
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          {loading ? <Spinner /> : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr><th>Name</th><th>Username</th><th>Email</th><th>Phone</th><th>City</th><th></th></tr>
                </thead>
                <tbody>
                  {customers.length === 0 && <tr><td colSpan="6" className="text-center text-muted py-3">No customers found.</td></tr>}
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td>{c.fullName}</td>
                      <td>{c.username}</td>
                      <td>{c.email}</td>
                      <td>{c.phone}</td>
                      <td>{c.city || "-"}</td>
                      <td>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c.id)}>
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

export default ManageCustomers;
