"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Box,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { RECEIPT_KEY } from "@/components/store";
import { SectionLabel } from "@/components/ui";
import {
  ACCESSORIES,
  finishName,
  money,
  PRICE,
  productImage,
  readReceipt,
} from "@/lib/shop";
import { getDemoOrder, type OperationsOrder } from "@/lib/operations";

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [activeOrder, setActiveOrder] = useState<OperationsOrder | null>(null);
  const [searched, setSearched] = useState(false);
  const [certModal, setCertModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(RECEIPT_KEY);
      const r = readReceipt(raw);
      if (r) {
        setOrderId(r.id);
        setSearched(true);
        setLoading(true);
        void getDemoOrder(r.id)
          .then(setActiveOrder)
          .catch((requestError) => {
            setError(requestError instanceof Error ? requestError.message : "We could not find that demo order.");
          })
          .finally(() => setLoading(false));
      }
    } catch {}
  }, []);

  const handleSearch = async (idToSearch?: string) => {
    const target = (idToSearch || orderId).trim().toUpperCase();
    if (!target) return;
    setOrderId(target);
    setSearched(true);
    setActiveOrder(null);
    setError("");
    setLoading(true);
    try {
      setActiveOrder(await getDemoOrder(target));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "We could not find that demo order.");
    } finally {
      setLoading(false);
    }
  };

  const loadSample = () => {
    void handleSearch("SQ-8E49A21F");
  };

  const completedStages = activeOrder
    ? { Calibrating: 1, "QC Approved": 2, Dispatched: 3, Delivered: 4 }[activeOrder.status]
    : 0;
  const statusTitle = activeOrder?.status === "Delivered"
    ? "Delivered"
    : activeOrder?.status === "Dispatched"
      ? "In transit"
      : activeOrder?.status === "QC Approved"
        ? "Quality check passed"
        : "In acoustic calibration";
  const createdLabel = activeOrder?.created
    ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(activeOrder.created))
    : "Demo order";

  return (
    <main className="track-page-shell" id="main">
      <div className="shell track-container">
        <div className="track-head">
          <Link href="/" className="back-link">
            <ArrowLeft size={16} /> Back to Storefront
          </Link>
          <SectionLabel>SONIQ Ops demo</SectionLabel>
          <h1>Order tracking<span>.</span></h1>
          <p className="track-sub">
            View the latest sample fulfillment status recorded by the operations dashboard.
          </p>
        </div>

        <div className="track-search-card">
          <label htmlFor="order-input" className="track-search-label">
            Enter Order Confirmation Number:
          </label>
          <div className="track-input-row">
            <div className="input-with-icon">
              <Search size={16} className="search-icon" />
              <input
                id="order-input"
                type="text"
                placeholder="E.G. SQ-XXXXXXXX"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value.toUpperCase())}
                className="track-input"
              />
            </div>
            <button
              type="button"
              className="btn primary"
              onClick={() => handleSearch()}
            >
              Track Order
            </button>
            <button
              type="button"
              className="btn secondary"
              onClick={loadSample}
            >
              Load Demo Order
            </button>
          </div>
        </div>

        {searched && loading && <div className="tracking-state-message" role="status"><Clock size={16} /> Looking up that demo order…</div>}
        {searched && !loading && error && <div className="tracking-state-message error" role="alert">{error}</div>}
        {searched && activeOrder && (
          <div className="track-results-grid">
            {/* Left Column: Interactive Timeline & Live Logistics */}
            <div className="timeline-card">
              <div className="timeline-header">
                <div>
                  <span className="order-tag">ORDER {activeOrder.id}</span>
                  <h2>{statusTitle}</h2>
                  <span className="carrier-text">
                    Delivery: <strong>{activeOrder.method}</strong> · Payment: <strong>Not charged</strong>
                  </span>
                </div>
                <div className="eta-badge">
                  <Clock size={15} />
                  <span>{activeOrder.status === "Delivered" ? "Marked delivered" : "Sample status · " + activeOrder.status}</span>
                </div>
              </div>

              <div className="timeline-flow">
                {[
                  { title: "Demo order recorded", desc: "The order and finish selection were saved to the local operations workspace." },
                  { title: "Quality check", desc: "Sample calibration stage managed from the SONIQ Ops dashboard." },
                  { title: "Carrier handoff", desc: "Shipment status can be advanced by the operations dashboard." },
                  { title: "Delivered", desc: "Final sample fulfillment status." },
                ].map((step, idx) => {
                  const done = idx < completedStages;
                  const current = idx === completedStages && activeOrder.status !== "Delivered";
                  return (
                  <div key={idx} className={`timeline-step ${done ? "completed" : "pending"} ${current ? "current" : ""}`}>
                    <div className="step-marker">
                      {done ? <CheckCircle2 size={18} /> : <div className="step-circle" />}
                      {idx < 3 && <div className="step-line" />}
                    </div>
                    <div className="step-content">
                      <div className="step-title-row">
                        <h4>{step.title}</h4>
                        <span className="step-timestamp">{done ? (idx === 0 ? createdLabel : "Sample status") : current ? "In progress" : "Pending"}</span>
                      </div>
                      <p>{step.desc}</p>
                      {idx === 1 && done && (
                        <button
                          type="button"
                          className="cert-btn-link"
                          onClick={() => setCertModal(true)}
                        >
                          <Award size={14} /> View sample QC certificate
                        </button>
                      )}
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Order Manifest & Delivery Details */}
            <div className="order-manifest-card">
              <h3 className="manifest-title">Shipment Manifest</h3>
              <div className="manifest-items">
                {activeOrder.items.map((i) => (
                  <div key={i.finish} className="manifest-row">
                    <img src={productImage(i.finish)} width={50} height={50} alt="" />
                    <div className="manifest-info">
                      <strong>SONIQ X1 Pro</strong>
                      <span>{finishName(i.finish)} Finish × {i.quantity}</span>
                    </div>
                    <strong>{money(i.quantity * PRICE, activeOrder.currency)}</strong>
                  </div>
                ))}

                {activeOrder.accessories?.map((accId) => {
                  const acc = ACCESSORIES.find((a) => a.id === accId);
                  if (!acc) return null;
                  return (
                    <div key={accId} className="manifest-row accessory">
                      <div className="acc-mini-icon">
                        <Box size={18} />
                      </div>
                      <div className="manifest-info">
                        <strong>{acc.name}</strong>
                        <span>Studio Ecosystem Accessory</span>
                      </div>
                      <strong>{money(acc.price, activeOrder.currency)}</strong>
                    </div>
                  );
                })}
              </div>

              <div className="manifest-delivery-box">
                <div className="manifest-box-row">
                  <MapPin size={16} />
                  <div>
                    <span className="box-label">Destination</span>
                    <p>Address is not stored in this demo.</p>
                  </div>
                </div>
                <div className="manifest-box-row">
                  <Truck size={16} />
                  <div>
                    <span className="box-label">Service Level</span>
                    <p>{activeOrder.delivery === "express" ? "DHL Express (sample)" : "Standard delivery (sample)"}</p>
                  </div>
                </div>
              </div>
              <div className="manifest-total-row">
                <span>Demo order total</span>
                <strong>{activeOrder.total}</strong>
              </div>

              <div className="manifest-guarantee">
                <ShieldCheck size={16} />
                <span>Demo tracking only · no carrier label or payment is created.</span>
              </div>
            </div>
          </div>
        )}

        {/* Acoustic Quality Certificate Modal */}
        {certModal && (
          <div className="cert-modal-backdrop" onClick={() => setCertModal(false)}>
            <div className="cert-modal-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="cert-head">
                <Award size={28} className="gold-seal" />
                <h2>Sample acoustic calibration certificate</h2>
                <span className="cert-sub">DEMO RECORD · NOT A PRODUCT CERTIFICATION</span>
              </div>
              <div className="cert-body">
                <div className="cert-grid">
                  <div>
                    <span className="cert-field-label">Serial Number</span>
                    <strong>SQ-X1P-84902-A</strong>
                  </div>
                  <div>
                    <span className="cert-field-label">Calibration Date</span>
                    <strong>Nov 24, 2026</strong>
                  </div>
                  <div>
                    <span className="cert-field-label">Total Harmonic Distortion</span>
                    <strong>0.048% @ 1kHz, 94dB</strong>
                  </div>
                  <div>
                    <span className="cert-field-label">Channel Match</span>
                    <strong>±0.08 dB Coherence</strong>
                  </div>
                  <div>
                    <span className="cert-field-label">Target Compliance</span>
                    <strong>99.4% Harman 2024</strong>
                  </div>
                  <div>
                    <span className="cert-field-label">Lead Engineer</span>
                    <strong>Dr. K. Lindqvist (Chief Acoustic Eng.)</strong>
                  </div>
                </div>
                <div className="cert-seal-footer">
                  <div className="certified-stamp">SAMPLE CALIBRATION RECORD</div>
                  <button className="btn primary" onClick={() => setCertModal(false)}>
                    Close Certificate
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
