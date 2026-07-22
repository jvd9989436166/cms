import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { customerService } from "../../api/services";
import Spinner from "../../components/common/Spinner";

const Invoice = () => {
  const { id } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    customerService.getInvoice(id)
      .then(({ data }) => setInvoice(data.data))
      .catch(() => toast.error("Unable to load invoice"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner fullPage />;
  if (!invoice) return <div className="container py-5 text-center">Invoice not available.</div>;

  const c = invoice.courier;

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-end mb-3 no-print">
        <button className="btn btn-primary" onClick={() => window.print()}>
          <i className="bi bi-download me-1"></i>Download / Print
        </button>
      </div>

      <div className="card border-0 shadow-sm p-4" id="invoice-content">
        <div className="d-flex justify-content-between align-items-start mb-4">
          <div>
            <h3 className="fw-bold text-primary mb-0"><i className="bi bi-truck me-2"></i>CMS</h3>
            <p className="text-muted mb-0">Courier Management System</p>
          </div>
          <div className="text-end">
            <h5 className="mb-0">INVOICE</h5>
            <p className="text-muted mb-0">#{invoice.invoiceNumber}</p>
            <p className="text-muted mb-0">{new Date(invoice.generatedAt).toLocaleDateString()}</p>
          </div>
        </div>

        <hr />

        <div className="row mb-4">
          <div className="col-md-6">
            <p className="text-muted small mb-1">BILLED TO</p>
            <p className="mb-0 fw-semibold">{invoice.customerName}</p>
            <p className="mb-0">{invoice.customerEmail}</p>
          </div>
          <div className="col-md-6 text-md-end">
            <p className="text-muted small mb-1">TRACKING NUMBER</p>
            <p className="mb-0 fw-semibold">{c.trackingNumber}</p>
          </div>
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>Description</th>
              <th>Weight</th>
              <th>Product Type</th>
              <th className="text-end">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Courier Shipping ({c.senderName} → {c.receiverName}){c.fragile ? " · Fragile" : ""}</td>
              <td>{c.weightKg} kg</td>
              <td>{c.productType ? c.productType.replaceAll("_", " ") : "-"}</td>
              <td className="text-end">₹{invoice.amount}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <th colSpan="3" className="text-end">Total</th>
              <th className="text-end">₹{invoice.amount}</th>
            </tr>
          </tfoot>
        </table>

        <p className="small text-muted mb-1">
          <strong>Payment Method:</strong> Cash on Delivery
          {c.expectedDeliveryDate && (
            <> &nbsp;|&nbsp; <strong>Expected Delivery:</strong> {new Date(c.expectedDeliveryDate).toLocaleDateString()}</>
          )}
        </p>
        <p className="text-muted small mt-3 mb-0">Thank you for choosing CMS for your shipping needs.</p>
      </div>
    </div>
  );
};

export default Invoice;
