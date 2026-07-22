import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const roleHome = { ADMIN: "/admin/dashboard", CUSTOMER: "/customer/dashboard", AGENT: "/agent/dashboard" };
const roleProfile = { ADMIN: "/admin/profile", CUSTOMER: "/customer/profile", AGENT: "/agent/profile" };

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          <i className="bi bi-truck me-2"></i>CMS
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navMenu">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
            {(!user || user.role !== "ADMIN") && (
              <li className="nav-item">
                <Link className="nav-link" to="/track">Track Courier</Link>
              </li>
            )}

            {!user && (
              <>
                <li className="nav-item"><Link className="nav-link" to="/login">Login</Link></li>
                <li className="nav-item">
                  <Link className="btn btn-light btn-sm text-primary fw-semibold px-3" to="/register">Register</Link>
                </li>
              </>
            )}

            {user && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to={roleHome[user.role]}>Dashboard</Link>
                </li>
                {user.role === "ADMIN" && (
                  <>
                    <li className="nav-item"><Link className="nav-link" to="/admin/customers">Customers</Link></li>
                    <li className="nav-item"><Link className="nav-link" to="/admin/agents">Delivery Persons</Link></li>
                    <li className="nav-item"><Link className="nav-link" to="/admin/couriers">Couriers</Link></li>
                    <li className="nav-item"><Link className="nav-link" to="/admin/issues">Issues</Link></li>
                    <li className="nav-item"><Link className="nav-link" to="/admin/reports">Reports</Link></li>
                  </>
                )}
                {user.role === "CUSTOMER" && (
                  <li className="nav-item">
                    <Link className="nav-link" to="/customer/notifications" title="Notifications">
                      <i className="bi bi-bell"></i>
                    </Link>
                  </li>
                )}
                <li className="nav-item">
                  <Link className="nav-link" to={roleProfile[user.role]} title="My Profile">
                    <i className="bi bi-person-circle me-1"></i>{user.fullName}
                  </Link>
                </li>
                <li className="nav-item">
                  <button className="btn btn-outline-light btn-sm px-3" onClick={handleLogout}>
                    Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
