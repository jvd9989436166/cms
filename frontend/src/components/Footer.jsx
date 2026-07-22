import React from "react";

const Footer = () => (
  <footer className="bg-dark text-light py-4 mt-auto">
    <div className="container text-center">
      <p className="mb-1 fw-semibold"><i className="bi bi-truck me-2"></i>Courier Management System</p>
      <p className="mb-0 small text-secondary">&copy; {new Date().getFullYear()} CMS. Built with Spring Boot &amp; React.</p>
    </div>
  </footer>
);

export default Footer;
