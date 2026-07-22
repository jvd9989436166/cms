import React from "react";
import { Link } from "react-router-dom";

const features = [
  { icon: "bi-box-seam", title: "Book a Courier", text: "Schedule a pickup in minutes with instant cost estimates." },
  { icon: "bi-geo-alt", title: "Live Tracking", text: "Track your parcel in real time with a full status timeline." },
  { icon: "bi-shield-check", title: "Secure & Reliable", text: "Role-based access, encrypted credentials, JWT-secured APIs." },
  { icon: "bi-graph-up", title: "Smart Analytics", text: "Admins get live revenue, delivery and performance insights." },
];

const LandingPage = () => {
  return (
    <div>
      <section className="bg-primary text-white py-5">
        <div className="container py-5">
          <div className="row align-items-center">
            <div className="col-lg-7">
              <h1 className="display-4 fw-bold mb-3">Ship Anything, Anywhere — On Time.</h1>
              <p className="lead mb-4">
                A modern courier management platform for customers, delivery agents and administrators.
                Book parcels, calculate shipping cost instantly, and track deliveries live.
              </p>
              <div className="d-flex gap-3 flex-wrap">
                <Link to="/register" className="btn btn-light btn-lg text-primary fw-semibold">Get Started</Link>
                <Link to="/track" className="btn btn-outline-light btn-lg">Track a Courier</Link>
              </div>
            </div>
            <div className="col-lg-5 text-center d-none d-lg-block">
              <i className="bi bi-truck" style={{ fontSize: "14rem", opacity: 0.85 }}></i>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5 bg-light">
        <div className="container py-4">
          <h2 className="text-center fw-bold mb-5">Why Choose CMS?</h2>
          <div className="row g-4">
            {features.map((f) => (
              <div className="col-md-6 col-lg-3" key={f.title}>
                <div className="card h-100 border-0 shadow-sm text-center p-3">
                  <div className="card-body">
                    <i className={`bi ${f.icon} text-primary mb-3`} style={{ fontSize: "2.5rem" }}></i>
                    <h5 className="card-title fw-semibold">{f.title}</h5>
                    <p className="card-text text-muted">{f.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="row text-center g-4">
            <div className="col-md-3">
              <h3 className="fw-bold text-primary">₹50</h3>
              <p className="text-muted mb-0">Base shipping price</p>
            </div>
            <div className="col-md-3">
              <h3 className="fw-bold text-primary">24-48h</h3>
              <p className="text-muted mb-0">Express delivery window</p>
            </div>
            <div className="col-md-3">
              <h3 className="fw-bold text-primary">100%</h3>
              <p className="text-muted mb-0">Live tracking coverage</p>
            </div>
            <div className="col-md-3">
              <h3 className="fw-bold text-primary">24/7</h3>
              <p className="text-muted mb-0">Booking availability</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
