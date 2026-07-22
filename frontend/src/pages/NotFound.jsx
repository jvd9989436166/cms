import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="container text-center py-5">
    <i className="bi bi-exclamation-triangle text-warning" style={{ fontSize: "5rem" }}></i>
    <h1 className="display-4 fw-bold mt-3">404</h1>
    <p className="lead text-muted">Oops! The page you're looking for doesn't exist.</p>
    <Link to="/" className="btn btn-primary mt-3">Back to Home</Link>
  </div>
);

export default NotFound;
