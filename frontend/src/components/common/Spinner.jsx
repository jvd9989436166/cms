import React from "react";

const Spinner = ({ fullPage }) => {
  const content = (
    <div className="d-flex justify-content-center align-items-center py-5">
      <div className="spinner-border text-primary" role="status" style={{ width: "3rem", height: "3rem" }}>
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );

  if (fullPage) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "100vh" }}>
        {content}
      </div>
    );
  }
  return content;
};

export default Spinner;
