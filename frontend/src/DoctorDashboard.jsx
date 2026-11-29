import React, { useEffect, useRef, useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:5000/api";

const BACKEND_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, "");

/* =========================================================
   SMALL UI COMPONENTS
========================================================= */

function StatCard({ title, value, subtitle, icon, type }) {
  const backgrounds = {
    blue: "linear-gradient(135deg,#eff6ff,#dbeafe)",
    purple: "linear-gradient(135deg,#f5f3ff,#ede9fe)",
    green: "linear-gradient(135deg,#ecfdf5,#d1fae5)",
    orange: "linear-gradient(135deg,#fff7ed,#ffedd5)",
  };

  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e8eef7",
        borderRadius: "18px",
        padding: "20px",
        display: "flex",
        alignItems: "center",
        gap: "16px",
        boxShadow: "0 8px 25px rgba(15,23,42,0.05)",
      }}
    >
      <div
        style={{
          width: "50px",
          height: "50px",
          borderRadius: "14px",
          background: backgrounds[type] || backgrounds.blue,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "23px",
        }}
      >
        {icon}
      </div>

      <div>
        <div
          style={{
            fontSize: "13px",
            color: "#64748b",
            marginBottom: "4px",
          }}
        >
          {title}
        </div>

        <div
          style={{
            fontSize: "25px",
            fontWeight: "800",
            color: "#0f172a",
          }}
        >
          {value}
        </div>

        <div
          style={{
            fontSize: "11px",
            color: "#94a3b8",
            marginTop: "2px",
          }}
        >
          {subtitle}
        </div>
      </div>
    </div>
  );
}

function InfoItem({ label, value }) {
  return (
    <div>
      <div
        style={{
          fontSize: "11px",
          color: "#94a3b8",
          fontWeight: "600",
          textTransform: "uppercase",
          letterSpacing: "0.4px",
          marginBottom: "5px",
        }}
      >
        {label}
      </div>

      <div
        style={{
          fontSize: "14px",
          fontWeight: "600",
          color: "#1e293b",
        }}
      >
        {value !== undefined &&
        value !== null &&
        value !== ""
          ? value
          : "Not available"}
      </div>
    </div>
  );
}

function Section({ title, subtitle, children }) {
  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #e8eef7",
        borderRadius: "18px",
        padding: "24px",
        boxShadow: "0 8px 30px rgba(15,23,42,0.045)",
        marginBottom: "18px",
      }}
    >
      <div style={{ marginBottom: "18px" }}>
        <h3
          style={{
            margin: 0,
            color: "#0f172a",
            fontSize: "17px",
            fontWeight: "750",
          }}
        >
          {title}
        </h3>

        {subtitle && (
          <p
            style={{
              margin: "5px 0 0",
              color: "#94a3b8",
              fontSize: "12px",
            }}
          >
            {subtitle}
          </p>
        )}
      </div>

      {children}
    </div>
  );
}

/* =========================================================
   MODAL
========================================================= */

function Modal({ title, children, onClose, width = "700px" }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15,23,42,0.55)",
        backdropFilter: "blur(5px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "20px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: width,
          maxHeight: "90vh",
          overflowY: "auto",
          background: "#fff",
          borderRadius: "20px",
          boxShadow: "0 25px 70px rgba(15,23,42,0.25)",
        }}
      >
        <div
          style={{
            padding: "20px 22px",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: "19px",
              fontWeight: "800",
              color: "#0f172a",
            }}
          >
            {title}
          </h2>

          <button
            onClick={onClose}
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "10px",
              border: "1px solid #e2e8f0",
              background: "#f8fafc",
              cursor: "pointer",
              fontSize: "18px",
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: "22px" }}>{children}</div>
      </div>
    </div>
  );
}



/* =========================================================
   LONGITUDINAL MONITORING VIEW
========================================================= */

function LongitudinalMonitoring({
  record,
  detail,
  loading,
  error,
  onBack,
  onRefresh,
  onFollowupAdded,
}) {
  const [uploading, setUploading] = useState(false);
  const [followupFile, setFollowupFile] = useState(null);
  const [heatmapUrl, setHeatmapUrl] = useState("");

  const active = detail || record;
  const baseline = active?.baseline || {};
  const followups = Array.isArray(active?.followups)
    ? active.followups
    : [];
  const latest = followups.length
    ? followups[followups.length - 1]
    : null;

  const imageUrl = (path) => {
    if (!path) return null;
    if (String(path).startsWith("http://") || String(path).startsWith("https://")) {
      return path;
    }
    return `${BACKEND_BASE_URL}/${String(path).replace(/^\/+/, "")}`;
  };

  const latestComparison =
    latest?.comparison || null;
  const latestChange =
    latest?.change_score ??
    latestComparison?.visual_change_score ??
    active?.latest_change_score ??
    0;
  const alert =
    latest?.doctor_alert ||
    active?.doctor_alert ||
    latestComparison?.doctor_review ||
    {};

  const change = latestComparison?.change || {};
  const latestMeasurements = latest?.measurements || latestComparison?.followup || {};
  const baselineMeasurements = baseline?.measurements || latestComparison?.baseline || {};

  const status =
    active?.monitoring_status ||
    latestComparison?.monitoring_status ||
    "BASELINE_ONLY";

  const formatDate = (value) => {
    if (!value) return "Not available";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const number = (value, digits = 2) => {
    if (value === null || value === undefined || value === "") {
      return "—";
    }
    const n = Number(value);
    return Number.isFinite(n) ? n.toFixed(digits) : "—";
  };

  const changeValue = (value) => {
    if (value === null || value === undefined || value === "") return "—";
    const n = Number(value);
    if (!Number.isFinite(n)) return "—";
    return `${n > 0 ? "+" : ""}${n.toFixed(2)}%`;
  };

  const uploadFollowup = async () => {
    if (!followupFile || !active?.lesion_id) {
      alert("Please select a follow-up image first.");
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("image", followupFile);

      const response = await fetch(
        `${API_BASE_URL}/monitoring/${active.lesion_id}/followup`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const message =
          data?.error ||
          data?.message ||
          "Follow-up processing failed.";
        throw new Error(message);
      }

      if (data?.heatmap?.image_path) {
        setHeatmapUrl(imageUrl(data.heatmap.image_path));
      }

      setFollowupFile(null);
      await onFollowupAdded?.();
      alert("Follow-up image processed successfully.");
    } catch (err) {
      console.error("Follow-up upload error:", err);
      alert(err.message || "Unable to process follow-up image.");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.monitorShell}>
        <div style={styles.loadingCard}>Loading longitudinal monitoring...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.monitorShell}>
        <button onClick={onBack} style={styles.backButton}>← Back to Dashboard</button>
        <div style={styles.errorCard}>{error}</div>
      </div>
    );
  }

  return (
    <div style={styles.monitorShell}>
      <div style={styles.monitorHeader}>
        <div>
          <div style={styles.eyebrow}>LONGITUDINAL MONITORING</div>
          <h2 style={styles.monitorTitle}>Lesion Follow-up Timeline</h2>
          <p style={styles.monitorSubtitle}>
            Compare the baseline lesion with follow-up observations over time.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button onClick={onRefresh} style={styles.secondaryButton}>↻ Refresh</button>
          <button onClick={onBack} style={styles.primaryButton}>← Back to Cases</button>
        </div>
      </div>

      <div style={styles.identityCard}>
        <div>
          <div style={styles.miniLabel}>PATIENT</div>
          <div style={styles.identityName}>{active?.patient_name || "Unknown Patient"}</div>
        </div>
        <div>
          <div style={styles.miniLabel}>CASE ID</div>
          <div style={styles.identityValue}>{active?.case_id || "—"}</div>
        </div>
        <div>
          <div style={styles.miniLabel}>LESION ID</div>
          <div style={styles.identityValue}>{active?.lesion_id || "—"}</div>
        </div>
        <div>
          <div style={styles.miniLabel}>STATUS</div>
          <span style={status === "DOCTOR_REVIEW_REQUIRED" ? styles.dangerPill : styles.successPill}>
            {status.replaceAll("_", " ")}
          </span>
        </div>
      </div>

      {alert?.required && (
        <div style={styles.alertBanner}>
          <div style={{ fontSize: "24px" }}>🚨</div>
          <div style={{ flex: 1 }}>
            <strong>Doctor Review Required</strong>
            <div style={{ marginTop: "4px", fontSize: "13px" }}>
              {alert.reason || "Significant visual change detected."}
            </div>
          </div>
          <div style={styles.alertScore}>{number(latestChange)}%</div>
        </div>
      )}

      <div style={styles.metricGrid}>
        <MetricTile title="Visual Change Score" value={`${number(latestChange)}%`} tone={Number(latestChange) >= 50 ? "danger" : "blue"} />
        <MetricTile title="Follow-up Visits" value={followups.length} tone="purple" />
        <MetricTile title="Baseline Area" value={number(baselineMeasurements.area, 1)} suffix=" px²" tone="green" />
        <MetricTile title="Latest Area" value={latest ? number(latestMeasurements.area, 1) : "—"} suffix={latest ? " px²" : ""} tone="orange" />
      </div>

      <div style={styles.sectionCard}>
        <div style={styles.sectionHead}>
          <div>
            <h3 style={styles.sectionTitle}>Baseline vs Latest</h3>
            <p style={styles.sectionSubtitle}>Visual evidence and measured lesion changes</p>
          </div>
          <span style={styles.datePill}>{latest ? `Latest: ${formatDate(latest.created_at)}` : "No follow-up yet"}</span>
        </div>

        <div style={styles.imageGrid}>
          <ImagePanel title="Baseline Image" date={baseline.created_at} src={imageUrl(baseline.image_path)} />
          <ImagePanel title="Latest Follow-up" date={latest?.created_at} src={imageUrl(latest?.image_path)} emptyText="No follow-up image available" />
          <ImagePanel title="Difference Heatmap" date={latest?.created_at} src={heatmapUrl || imageUrl(latest?.comparison?.heatmap_path || latest?.heatmap?.image_path || active?.heatmap?.image_path)} emptyText="Heatmap is returned with follow-up processing" />
        </div>
      </div>

      {latest && (
        <div style={styles.sectionCard}>
          <div style={styles.sectionHead}>
            <div>
              <h3 style={styles.sectionTitle}>Clinical Measurement Comparison</h3>
              <p style={styles.sectionSubtitle}>Values calculated by the longitudinal backend</p>
            </div>
          </div>

          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Measurement</th>
                  <th style={styles.th}>Baseline</th>
                  <th style={styles.th}>Latest</th>
                  <th style={styles.th}>Change</th>
                </tr>
              </thead>
              <tbody>
                <MeasurementRow label="Area" baseline={number(baselineMeasurements.area, 1)} latest={number(latestMeasurements.area, 1)} change={changeValue(change.area_percent)} />
                <MeasurementRow label="Diameter" baseline={number(baselineMeasurements.diameter)} latest={number(latestMeasurements.diameter)} change={changeValue(change.diameter_percent)} />
                <MeasurementRow label="Circularity" baseline={number(baselineMeasurements.circularity, 4)} latest={number(latestMeasurements.circularity, 4)} change={changeValue(change.circularity_percent)} />
                <MeasurementRow label="Color Index" baseline={number(baselineMeasurements.color_index, 4)} latest={number(latestMeasurements.color_index, 4)} change={changeValue(change.color_percent)} />
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div style={styles.sectionCard}>
        <div style={styles.sectionHead}>
          <div>
            <h3 style={styles.sectionTitle}>Follow-up Timeline</h3>
            <p style={styles.sectionSubtitle}>Baseline and subsequent monitoring events</p>
          </div>
        </div>

        <div style={styles.timeline}>
          <TimelineItem
            first
            title="Baseline captured"
            date={baseline.created_at}
            description="Initial lesion image and measurements stored for longitudinal comparison."
            score="Baseline"
          />
          {followups.map((item, index) => {
            const itemComparison = item.comparison || {};
            const itemScore = item.change_score ?? itemComparison.visual_change_score;
            const itemAlert = item.doctor_alert || itemComparison.doctor_review;
            return (
              <TimelineItem
                key={item.followup_id || index}
                title={`Follow-up ${index + 1}`}
                date={item.created_at}
                description={
                  itemAlert?.required
                    ? itemAlert.reason || "Doctor review required."
                    : "Follow-up comparison completed."
                }
                score={itemScore != null ? `${number(itemScore)}% change` : "Processed"}
                danger={itemAlert?.required}
              />
            );
          })}
        </div>
      </div>

      <div style={styles.sectionCard}>
        <div style={styles.sectionHead}>
          <div>
            <h3 style={styles.sectionTitle}>Add Follow-up Visit</h3>
            <p style={styles.sectionSubtitle}>Upload a new image of the same lesion for backend comparison.</p>
          </div>
        </div>

        <div style={styles.uploadBox}>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={(event) => setFollowupFile(event.target.files?.[0] || null)}
            style={{ flex: 1, minWidth: "220px" }}
          />
          <button
            onClick={uploadFollowup}
            disabled={uploading || !followupFile}
            style={{
              ...styles.primaryButton,
              opacity: uploading || !followupFile ? 0.55 : 1,
              cursor: uploading || !followupFile ? "not-allowed" : "pointer",
            }}
          >
            {uploading ? "Processing..." : "Upload Follow-up"}
          </button>
        </div>
        <div style={styles.uploadNote}>
          The backend verifies that the uploaded image matches the baseline lesion before creating a follow-up record.
        </div>
      </div>

      <div style={styles.disclaimer}>
        <strong>Clinical Review Notice:</strong> Longitudinal measurements and visual-change scores are decision-support outputs. Final assessment and management remain with the qualified clinician.
      </div>
    </div>
  );
}

function MetricTile({ title, value, suffix = "", tone = "blue" }) {
  const toneMap = {
    blue: ["#eff6ff", "#2563eb"],
    purple: ["#f5f3ff", "#7c3aed"],
    green: ["#ecfdf5", "#047857"],
    orange: ["#fff7ed", "#c2410c"],
    danger: ["#fef2f2", "#dc2626"],
  };
  const [background, color] = toneMap[tone] || toneMap.blue;
  return (
    <div style={styles.metricCard}>
      <div style={{ ...styles.metricIcon, background, color }}>●</div>
      <div>
        <div style={styles.metricLabel}>{title}</div>
        <div style={styles.metricValue}>{value}<span style={{ fontSize: "13px", fontWeight: "600" }}>{suffix}</span></div>
      </div>
    </div>
  );
}

function ImagePanel({ title, date, src, emptyText = "Image not available" }) {
  return (
    <div style={styles.imagePanel}>
      <div style={styles.imagePanelHead}>
        <strong>{title}</strong>
        <span>{date ? new Date(date).toLocaleDateString("en-IN") : "—"}</span>
      </div>
      <div style={styles.imageFrame}>
        {src ? (
          <img src={src} alt={title} style={styles.monitorImage} />
        ) : (
          <div style={styles.imageEmpty}>{emptyText}</div>
        )}
      </div>
    </div>
  );
}

function MeasurementRow({ label, baseline, latest, change }) {
  return (
    <tr>
      <td style={{ ...styles.td, fontWeight: "750", color: "#0f172a" }}>{label}</td>
      <td style={styles.td}>{baseline}</td>
      <td style={styles.td}>{latest}</td>
      <td style={{ ...styles.td, fontWeight: "750", color: String(change).startsWith("-") ? "#047857" : "#dc2626" }}>{change}</td>
    </tr>
  );
}

function TimelineItem({ first, title, date, description, score, danger }) {
  return (
    <div style={styles.timelineItem}>
      <div style={{ ...styles.timelineDot, background: danger ? "#dc2626" : "#2563eb" }} />
      <div style={styles.timelineLine} />
      <div style={{ flex: 1 }}>
        <div style={styles.timelineTop}>
          <strong>{title}</strong>
          <span style={danger ? styles.dangerPill : styles.infoPill}>{score}</span>
        </div>
        <div style={styles.timelineDate}>{date ? new Date(date).toLocaleString("en-IN") : "Date unavailable"}</div>
        <div style={styles.timelineDescription}>{description}</div>
      </div>
    </div>
  );
}

const styles = {
  monitorShell: {
    marginTop: "22px",
    paddingBottom: "30px",
  },
  monitorHeader: {
    background: "linear-gradient(135deg,#ffffff,#f4f8ff)",
    border: "1px solid #dbe5f1",
    borderRadius: "20px",
    padding: "24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "18px",
    flexWrap: "wrap",
    marginBottom: "18px",
  },
  eyebrow: { color: "#2563eb", fontSize: "11px", fontWeight: "800", letterSpacing: "0.8px", marginBottom: "6px" },
  monitorTitle: { margin: 0, fontSize: "27px", fontWeight: "800", color: "#0f172a" },
  monitorSubtitle: { margin: "7px 0 0", color: "#64748b", fontSize: "13px" },
  primaryButton: { border: "none", background: "linear-gradient(135deg,#2563eb,#1d4ed8)", color: "#fff", padding: "10px 15px", borderRadius: "10px", cursor: "pointer", fontWeight: "750" },
  secondaryButton: { border: "1px solid #cbd5e1", background: "#fff", color: "#334155", padding: "10px 15px", borderRadius: "10px", cursor: "pointer", fontWeight: "750" },
  backButton: { border: "1px solid #cbd5e1", background: "#fff", color: "#334155", padding: "10px 15px", borderRadius: "10px", cursor: "pointer", fontWeight: "750", marginBottom: "14px" },
  identityCard: { background: "#fff", border: "1px solid #e8eef7", borderRadius: "18px", padding: "18px 20px", display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr", gap: "18px", alignItems: "center", boxShadow: "0 8px 25px rgba(15,23,42,0.04)", marginBottom: "18px" },
  miniLabel: { fontSize: "10px", color: "#94a3b8", fontWeight: "800", marginBottom: "5px", letterSpacing: "0.5px" },
  identityName: { fontSize: "17px", fontWeight: "800", color: "#0f172a" },
  identityValue: { fontSize: "13px", fontWeight: "700", color: "#334155", wordBreak: "break-word" },
  successPill: { display: "inline-block", width: "fit-content", background: "#ecfdf5", color: "#047857", padding: "6px 9px", borderRadius: "999px", fontSize: "10px", fontWeight: "800" },
  dangerPill: { display: "inline-block", width: "fit-content", background: "#fef2f2", color: "#dc2626", padding: "6px 9px", borderRadius: "999px", fontSize: "10px", fontWeight: "800" },
  infoPill: { display: "inline-block", background: "#eff6ff", color: "#2563eb", padding: "5px 8px", borderRadius: "999px", fontSize: "10px", fontWeight: "800" },
  alertBanner: { background: "linear-gradient(135deg,#fff1f2,#fff7ed)", border: "1px solid #fecaca", borderRadius: "16px", padding: "15px 18px", display: "flex", alignItems: "center", gap: "13px", color: "#991b1b", marginBottom: "18px" },
  alertScore: { fontSize: "22px", fontWeight: "900", color: "#dc2626" },
  metricGrid: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "14px", marginBottom: "18px" },
  metricCard: { background: "#fff", border: "1px solid #e8eef7", borderRadius: "16px", padding: "17px", display: "flex", alignItems: "center", gap: "12px" },
  metricIcon: { width: "36px", height: "36px", borderRadius: "11px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px" },
  metricLabel: { fontSize: "11px", color: "#64748b", fontWeight: "650" },
  metricValue: { marginTop: "3px", fontSize: "22px", fontWeight: "850", color: "#0f172a" },
  sectionCard: { background: "#fff", border: "1px solid #e8eef7", borderRadius: "18px", padding: "22px", marginBottom: "18px", boxShadow: "0 8px 25px rgba(15,23,42,0.035)" },
  sectionHead: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", marginBottom: "18px", flexWrap: "wrap" },
  sectionTitle: { margin: 0, fontSize: "17px", fontWeight: "800", color: "#0f172a" },
  sectionSubtitle: { margin: "5px 0 0", color: "#94a3b8", fontSize: "12px" },
  datePill: { background: "#f8fafc", border: "1px solid #e2e8f0", padding: "7px 10px", borderRadius: "9px", fontSize: "11px", color: "#64748b", fontWeight: "700" },
  imageGrid: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "14px" },
  imagePanel: { border: "1px solid #e2e8f0", borderRadius: "14px", overflow: "hidden", background: "#f8fafc" },
  imagePanelHead: { padding: "11px 13px", display: "flex", justifyContent: "space-between", gap: "10px", alignItems: "center", fontSize: "11px", color: "#334155", background: "#fff", borderBottom: "1px solid #e2e8f0" },
  imageFrame: { height: "245px", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f172a" },
  monitorImage: { width: "100%", height: "100%", objectFit: "contain" },
  imageEmpty: { color: "#94a3b8", fontSize: "12px", padding: "20px", textAlign: "center" },
  tableWrap: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse", minWidth: "650px" },
  th: { textAlign: "left", padding: "12px", background: "#f8fafc", color: "#64748b", fontSize: "11px", borderBottom: "1px solid #e2e8f0" },
  td: { padding: "13px 12px", borderBottom: "1px solid #eef2f7", fontSize: "13px", color: "#475569" },
  timeline: { position: "relative" },
  timelineItem: { position: "relative", display: "flex", gap: "15px", paddingBottom: "22px" },
  timelineDot: { width: "12px", height: "12px", borderRadius: "50%", flexShrink: 0, marginTop: "4px", boxShadow: "0 0 0 5px #eff6ff" },
  timelineLine: { position: "absolute", left: "5px", top: "16px", bottom: "0", width: "2px", background: "#e2e8f0" },
  timelineTop: { display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "center" },
  timelineDate: { marginTop: "4px", fontSize: "11px", color: "#94a3b8" },
  timelineDescription: { marginTop: "7px", fontSize: "13px", color: "#475569", lineHeight: "1.55" },
  uploadBox: { border: "1px dashed #93c5fd", background: "#f8fbff", borderRadius: "14px", padding: "18px", display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" },
  uploadNote: { marginTop: "10px", color: "#94a3b8", fontSize: "11px", lineHeight: "1.5" },
  disclaimer: { background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "13px", padding: "14px 16px", color: "#92400e", fontSize: "12px", lineHeight: "1.6" },
  loadingCard: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: "16px", padding: "55px", textAlign: "center", color: "#64748b" },
  errorCard: { background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", borderRadius: "16px", padding: "20px" },
};


/* =========================================================
   DOCTOR DASHBOARD
========================================================= */

function DoctorDashboard({ go, setResult }) {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCase, setSelectedCase] = useState(null);
  const [mainView, setMainView] = useState("dashboard");
  const [monitoringRecords, setMonitoringRecords] = useState([]);
  const [selectedMonitoring, setSelectedMonitoring] = useState(null);
  const [monitoringDetail, setMonitoringDetail] = useState(null);
  const [monitoringLoading, setMonitoringLoading] = useState(false);
  const [monitoringError, setMonitoringError] = useState("");

  const [modal, setModal] = useState(null);

  const [doctorNotes, setDoctorNotes] = useState("");
  const [doctorAdvice, setDoctorAdvice] = useState("");

  const [savingNotes, setSavingNotes] = useState(false);
  const [savingAdvice, setSavingAdvice] = useState(false);
  const [savingAnnotation, setSavingAnnotation] = useState(false);

  const [annotationImage, setAnnotationImage] = useState(null);

  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const drawingRef = useRef(false);

  /* =======================================================
     LOAD LONGITUDINAL MONITORING
  ======================================================= */

  const loadMonitoringRecords = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/monitoring`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || data?.message || "Failed to load monitoring records.");
      }
      setMonitoringRecords(Array.isArray(data?.lesions) ? data.lesions : []);
    } catch (error) {
      console.error("Monitoring load error:", error);
      setMonitoringRecords([]);
    }
  };

  const openLongitudinal = async (caseItem) => {
    const record = monitoringRecords.find(
      (item) => item.case_id === caseItem.case_id
    );

    if (!record) {
      alert("Longitudinal monitoring has not been created for this case yet.");
      return;
    }

    setSelectedCase(null);
    setSelectedMonitoring(record);
    setMonitoringDetail(record);
    setMonitoringError("");
    setMainView("longitudinal");
    setMonitoringLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/monitoring/${record.lesion_id}`
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Unable to load longitudinal details.");
      }
      setMonitoringDetail(data?.lesion || record);
    } catch (error) {
      console.error("Longitudinal detail error:", error);
      setMonitoringError(error.message || "Unable to load longitudinal details.");
    } finally {
      setMonitoringLoading(false);
    }

    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 50);
  };

  const refreshLongitudinal = async () => {
    if (!selectedMonitoring?.lesion_id) {
      await loadMonitoringRecords();
      return;
    }

    setMonitoringLoading(true);
    setMonitoringError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/monitoring/${selectedMonitoring.lesion_id}`
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Unable to refresh longitudinal details.");
      }
      setMonitoringDetail(data?.lesion || null);
      await loadMonitoringRecords();
    } catch (error) {
      console.error("Longitudinal refresh error:", error);
      setMonitoringError(error.message || "Unable to refresh longitudinal details.");
    } finally {
      setMonitoringLoading(false);
    }
  };

  const closeLongitudinal = () => {
    setMainView("dashboard");
    setSelectedMonitoring(null);
    setMonitoringDetail(null);
    setMonitoringError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* =======================================================
     LOAD CASES
  ======================================================= */

  const loadCases = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/cases`);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to load clinical cases."
        );
      }

      setCases(data?.cases || []);

      if (selectedCase?.case_id) {
        const refreshed = (data?.cases || []).find(
          (item) =>
            item.case_id === selectedCase.case_id
        );

        if (refreshed) {
          setSelectedCase(refreshed);
        }
      }
    } catch (error) {
      console.error("Doctor Dashboard error:", error);

      alert(
        error.message ||
          "Unable to load clinical cases."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCases();
    loadMonitoringRecords();
  }, []);

  /* =======================================================
     OPEN CASE
  ======================================================= */

  const openCase = (item) => {
    setMainView("case");
    setSelectedCase(item);

    setDoctorNotes(item.doctor_notes || "");
    setDoctorAdvice(item.doctor_advice || "");

    setTimeout(() => {
      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: "smooth",
      });
    }, 100);
  };

  /* =======================================================
     CLOSE CASE
  ======================================================= */

  const closeCase = () => {
    setSelectedCase(null);
    setMainView("dashboard");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  /* =======================================================
     UPDATE CASE
  ======================================================= */

  const updateCase = async (updates) => {
    if (!selectedCase?.case_id) {
      throw new Error("No clinical case selected.");
    }

    const response = await fetch(
      `${API_BASE_URL}/cases/${selectedCase.case_id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data?.message || "Failed to update clinical case."
      );
    }

    if (data?.case) {
      setSelectedCase(data.case);

      setCases((previous) =>
        previous.map((item) =>
          item.case_id === data.case.case_id
            ? data.case
            : item
        )
      );
    }

    return data.case;
  };

  /* =======================================================
     SAVE DOCTOR NOTES
  ======================================================= */

  const saveDoctorNotes = async () => {
    try {
      setSavingNotes(true);

      await updateCase({
        doctor_notes: doctorNotes,
        status: "DOCTOR_REVIEW_IN_PROGRESS",
      });

      setModal(null);

      alert("Doctor notes saved successfully.");
    } catch (error) {
      console.error(error);

      alert(
        error.message ||
          "Unable to save doctor notes."
      );
    } finally {
      setSavingNotes(false);
    }
  };

  /* =======================================================
     SAVE DOCTOR ADVICE
  ======================================================= */

  const saveDoctorAdvice = async () => {
    try {
      setSavingAdvice(true);

      await updateCase({
        doctor_advice: doctorAdvice,
        status: "DOCTOR_REVIEW_IN_PROGRESS",
      });

      setModal(null);

      alert("Doctor advice saved successfully.");
    } catch (error) {
      console.error(error);

      alert(
        error.message ||
          "Unable to save doctor advice."
      );
    } finally {
      setSavingAdvice(false);
    }
  };

  /* =======================================================
     IMAGE URL
  ======================================================= */

  const getImageUrl = () => {
    // The prediction API commonly stores the uploaded image as a data URL.
    // Do not prepend the backend URL to data:/blob: URLs, or the browser
    // will try to load an invalid URL and the annotation image will be broken.
    const original =
      selectedCase?.image?.original ||
      selectedCase?.image?.original_image ||
      selectedCase?.original_image ||
      selectedCase?.image_url ||
      null;

    if (typeof original !== "string" || !original.trim()) {
      return null;
    }

    const imageValue = original.trim();

    if (/^(data:image\/|blob:|https?:\/\/)/i.test(imageValue)) {
      return imageValue;
    }

    // Relative paths such as "uploads/baseline_x.jpg" are served by Flask.
    return `${BACKEND_BASE_URL}/${imageValue.replace(/^\/+/, "")}`;
  };

  /* =======================================================
     OPEN ANNOTATION
  ======================================================= */

  const openAnnotation = () => {
    if (!selectedCase) {
      alert("Please select a clinical case first.");
      return;
    }

    const imageUrl = getImageUrl();

    if (!imageUrl) {
      alert(
        "Original clinical image is not available for this case."
      );
      return;
    }

    setAnnotationImage(imageUrl);
    setModal("annotation");
  };

  /* =======================================================
     CANVAS DRAWING
  ======================================================= */

  const setupCanvas = () => {
    const canvas = canvasRef.current;
    const image = imageRef.current;

    if (!canvas || !image) return;

    const width = image.clientWidth;
    const height = image.clientHeight;

    if (!width || !height) return;

    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    context.clearRect(
      0,
      0,
      canvas.width,
      canvas.height
    );

    context.lineWidth = 3;
    context.lineCap = "round";
    context.strokeStyle = "#ef4444";
  };

  const getCanvasPoint = (event) => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return { x: 0, y: 0 };
    }

    const rect = canvas.getBoundingClientRect();

    const clientX =
      event.clientX ??
      event.touches?.[0]?.clientX;

    const clientY =
      event.clientY ??
      event.touches?.[0]?.clientY;

    return {
      x:
        ((clientX - rect.left) /
          rect.width) *
        canvas.width,

      y:
        ((clientY - rect.top) /
          rect.height) *
        canvas.height,
    };
  };

  const startDrawing = (event) => {
    event.preventDefault();

    const canvas = canvasRef.current;

    if (!canvas) return;

    const context = canvas.getContext("2d");

    const point = getCanvasPoint(event);

    drawingRef.current = true;

    context.beginPath();
    context.moveTo(point.x, point.y);
  };

  const draw = (event) => {
    if (!drawingRef.current) return;

    event.preventDefault();

    const canvas = canvasRef.current;

    if (!canvas) return;

    const context = canvas.getContext("2d");

    const point = getCanvasPoint(event);

    context.lineTo(point.x, point.y);
    context.stroke();
  };

  const stopDrawing = () => {
    drawingRef.current = false;
  };

  /* =======================================================
     CLEAR ANNOTATION
  ======================================================= */

  const clearAnnotation = () => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const context = canvas.getContext("2d");

    context.clearRect(
      0,
      0,
      canvas.width,
      canvas.height
    );
  };

  /* =======================================================
     SAVE ANNOTATED IMAGE
  ======================================================= */

  const saveAnnotation = async () => {
    const canvas = canvasRef.current;
    const image = imageRef.current;

    if (!canvas || !image) {
      alert("Annotation canvas is not ready.");
      return;
    }

    try {
      setSavingAnnotation(true);

      const finalCanvas =
        document.createElement("canvas");

      finalCanvas.width = image.naturalWidth;
      finalCanvas.height = image.naturalHeight;

      const context =
        finalCanvas.getContext("2d");

      context.drawImage(
        image,
        0,
        0,
        finalCanvas.width,
        finalCanvas.height
      );

      context.drawImage(
        canvas,
        0,
        0,
        finalCanvas.width,
        finalCanvas.height
      );

      const annotatedImage =
        finalCanvas.toDataURL(
          "image/jpeg",
          0.9
        );

      const currentAnnotation =
        selectedCase?.doctor_annotation || {};

      await updateCase({
        image: {
          ...(selectedCase?.image || {}),
          annotated: annotatedImage,
        },

        doctor_annotation: {
          ...currentAnnotation,
          image: annotatedImage,
          items:
            currentAnnotation.items || [],
        },

        status: "DOCTOR_REVIEW_IN_PROGRESS",
      });

      setModal(null);

      alert(
        "Clinical image annotation saved successfully."
      );
    } catch (error) {
      console.error(
        "Annotation save error:",
        error
      );

      alert(
        error.message ||
          "Unable to save image annotation."
      );
    } finally {
      setSavingAnnotation(false);
    }
  };

  /* =======================================================
     START DOCTOR REVIEW
  ======================================================= */

  const startDoctorReview = () => {
    if (!selectedCase) {
      alert("Please select a clinical case.");
      return;
    }

    const patient =
      selectedCase.patient || {};

    const ai =
      selectedCase.ai_analysis || {};

    const abcde =
      selectedCase.abcde || {};

    if (setResult) {
      setResult({
        case_id: selectedCase.case_id,

        condition:
          ai.prediction ||
          ai.condition ||
          "Not available",

        confidence:
          Number(ai.confidence || 0),

        risk:
          ai.risk ||
          "Not available",

        cancer_status:
          ai.cancer_status ||
          "Not available",

        predicted_class:
          ai.predicted_class || "",

        probabilities:
          ai.probabilities || {},

        model:
          ai.model ||
          "Not available",

        device:
          ai.device || "",

        patient,

        preview: null,

        abcde,

        clinical_case: selectedCase,
      });
    }

    if (go) {
      go("Doctor Review");
    }
  };

  /* =======================================================
     STATISTICS
  ======================================================= */

  const totalCases = cases.length;

  const completedCases = cases.filter(
    (item) =>
      item.status === "SUMMARY_COMPLETED"
  ).length;

  const aiCompleted = cases.filter(
    (item) =>
      item.status === "AI_COMPLETED"
  ).length;

  const pendingCases = cases.filter(
    (item) =>
      item.status === "AI_PENDING"
  ).length;

  /* =======================================================
     SELECTED DATA
  ======================================================= */

  const patient =
    selectedCase?.patient || {};

  const ai =
    selectedCase?.ai_analysis || {};

  const abcde =
    selectedCase?.abcde || {};

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg,#f8fafc 0%,#eef4ff 100%)",
        padding: "28px",
        fontFamily:
          "Inter, Arial, Helvetica, sans-serif",
        color: "#0f172a",
      }}
    >
      <div
        style={{
          maxWidth: "1450px",
          margin: "0 auto",
        }}
      >

        {/* =================================================
            HERO
        ================================================= */}

        <div
          style={{
            background:
              "linear-gradient(135deg,#0f172a,#1e3a8a)",
            borderRadius: "24px",
            padding: "30px",
            color: "#fff",
            marginBottom: "22px",
            boxShadow:
              "0 15px 40px rgba(30,58,138,0.18)",
          }}
        >
          <div
            style={{
              display: "inline-block",
              background:
                "rgba(255,255,255,0.12)",
              border:
                "1px solid rgba(255,255,255,0.18)",
              padding: "6px 11px",
              borderRadius: "20px",
              fontSize: "11px",
              fontWeight: "700",
              marginBottom: "12px",
            }}
          >
            CLINICAL WORKSPACE
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: "32px",
              fontWeight: "800",
            }}
          >
            Doctor Dashboard
          </h1>

          <p
            style={{
              margin: "8px 0 0",
              color:
                "rgba(255,255,255,0.72)",
              fontSize: "14px",
            }}
          >
            AI-assisted dermatology case
            assessment and clinical review
          </p>
        </div>

        {mainView === "longitudinal" ? (
          <LongitudinalMonitoring
            record={selectedMonitoring}
            detail={monitoringDetail}
            loading={monitoringLoading}
            error={monitoringError}
            onBack={closeLongitudinal}
            onRefresh={refreshLongitudinal}
            onFollowupAdded={refreshLongitudinal}
          />
        ) : (
          <div>
        {/* =================================================
            STATS
        ================================================= */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(4,1fr)",
            gap: "16px",
            marginBottom: "22px",
          }}
        >
          <StatCard
            title="Total Cases"
            value={totalCases}
            subtitle="Clinical cases"
            icon="📋"
            type="blue"
          />

          <StatCard
            title="AI Completed"
            value={aiCompleted}
            subtitle="AI analysis available"
            icon="🤖"
            type="purple"
          />

          <StatCard
            title="Summary Ready"
            value={completedCases}
            subtitle="Ready for review"
            icon="✓"
            type="green"
          />

          <StatCard
            title="Pending"
            value={pendingCases}
            subtitle="Awaiting analysis"
            icon="⏳"
            type="orange"
          />
        </div>

        {/* =================================================
            CASE LIST
        ================================================= */}

        <div
          style={{
            background: "#fff",
            border:
              "1px solid #e8eef7",
            borderRadius: "20px",
            padding: "24px",
            boxShadow:
              "0 8px 30px rgba(15,23,42,0.045)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent:
                "space-between",
              alignItems: "center",
              marginBottom: "22px",
            }}
          >
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: "21px",
                  fontWeight: "800",
                }}
              >
                Clinical Cases
              </h2>

              <p
                style={{
                  margin: "5px 0 0",
                  color: "#94a3b8",
                  fontSize: "12px",
                }}
              >
                Patient cases available
                for clinical review
              </p>
            </div>

            <button
              onClick={() => {
                loadCases();
                loadMonitoringRecords();
              }}
              disabled={loading}
              style={{
                border: "none",
                background: "#2563eb",
                color: "#fff",
                padding: "10px 18px",
                borderRadius: "10px",
                cursor:
                  loading
                    ? "not-allowed"
                    : "pointer",
                fontWeight: "700",
              }}
            >
              {loading
                ? "Loading..."
                : "↻ Refresh"}
            </button>
          </div>

          {loading && (
            <div
              style={{
                padding: "60px",
                textAlign: "center",
                color: "#64748b",
              }}
            >
              Loading clinical cases...
            </div>
          )}

          {!loading &&
            cases.length === 0 && (
              <div
                style={{
                  padding: "55px",
                  textAlign: "center",
                  border:
                    "1px dashed #cbd5e1",
                  borderRadius: "14px",
                  background: "#f8fafc",
                }}
              >
                <div
                  style={{
                    fontSize: "34px",
                    marginBottom: "10px",
                  }}
                >
                  📋
                </div>

                <strong>
                  No Clinical Cases
                </strong>

                <p
                  style={{
                    color: "#94a3b8",
                    fontSize: "13px",
                  }}
                >
                  No patient cases are
                  currently available.
                </p>
              </div>
            )}

          {!loading &&
            cases.length > 0 && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fill,minmax(310px,1fr))",
                  gap: "18px",
                }}
              >
                {cases.map((item) => {
                  const itemPatient =
                    item.patient || {};

                  const itemAI =
                    item.ai_analysis || {};

                  const risk =
                    itemAI.risk ||
                    "Not available";

                  return (
                    <div
                      key={item.case_id}
                      style={{
                        background: "#fff",
                        border:
                          "1px solid #e5eaf2",
                        borderRadius: "17px",
                        padding: "20px",
                        boxShadow:
                          "0 5px 20px rgba(15,23,42,0.04)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent:
                            "space-between",
                          alignItems:
                            "flex-start",
                          marginBottom: "18px",
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontSize: "10px",
                              color: "#94a3b8",
                              fontWeight: "700",
                              marginBottom: "4px",
                            }}
                          >
                            CASE ID
                          </div>

                          <div
                            style={{
                              fontWeight: "800",
                              fontSize: "14px",
                            }}
                          >
                            {item.case_id}
                          </div>
                        </div>

                        <span
                          style={{
                            background:
                              item.status ===
                              "SUMMARY_COMPLETED"
                                ? "#ecfdf5"
                                : "#eff6ff",
                            color:
                              item.status ===
                              "SUMMARY_COMPLETED"
                                ? "#047857"
                                : "#2563eb",
                            padding:
                              "6px 9px",
                            borderRadius: "20px",
                            fontSize: "10px",
                            fontWeight: "700",
                          }}
                        >
                          {item.status ||
                            "AI_PENDING"}
                        </span>
                      </div>

                      <div
                        style={{
                          background:
                            "#f8fafc",
                          borderRadius: "12px",
                          padding: "14px",
                          marginBottom: "14px",
                        }}
                      >
                        <div
                          style={{
                            fontSize: "16px",
                            fontWeight: "750",
                            marginBottom: "8px",
                          }}
                        >
                          {itemPatient.name ||
                            "Unknown Patient"}
                        </div>

                        <div
                          style={{
                            display: "flex",
                            gap: "15px",
                            color: "#64748b",
                            fontSize: "12px",
                          }}
                        >
                          <span>
                            Age:{" "}
                            {itemPatient.age ??
                              "—"}
                          </span>

                          <span>
                            Gender:{" "}
                            {itemPatient.gender ||
                              "—"}
                          </span>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "1fr 1fr",
                          gap: "10px",
                          marginBottom: "15px",
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontSize: "10px",
                              color: "#94a3b8",
                              marginBottom: "4px",
                            }}
                          >
                            PREDICTION
                          </div>

                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "700",
                            }}
                          >
                            {itemAI.prediction ||
                              itemAI.condition ||
                              "Not available"}
                          </div>
                        </div>

                        <div>
                          <div
                            style={{
                              fontSize: "10px",
                              color: "#94a3b8",
                              marginBottom: "4px",
                            }}
                          >
                            CONFIDENCE
                          </div>

                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: "700",
                            }}
                          >
                            {itemAI.confidence !=
                            null
                              ? `${Number(
                                  itemAI.confidence
                                ).toFixed(2)}%`
                              : "—"}
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          justifyContent:
                            "space-between",
                          padding:
                            "10px 12px",
                          borderRadius: "10px",
                          background:
                            "#fff7ed",
                          marginBottom: "15px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "11px",
                            color: "#64748b",
                            fontWeight: "600",
                          }}
                        >
                          Risk Level
                        </span>

                        <strong
                          style={{
                            fontSize: "12px",
                            color: "#c2410c",
                          }}
                        >
                          {risk}
                        </strong>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "10px",
                        }}
                      >
                        <button
                          onClick={() => openCase(item)}
                          style={{
                            width: "100%",
                            border: "none",
                            padding: "12px",
                            borderRadius: "10px",
                            background: "linear-gradient(135deg,#2563eb,#1d4ed8)",
                            color: "#fff",
                            cursor: "pointer",
                            fontWeight: "700",
                          }}
                        >
                          Open Clinical Case →
                        </button>

                        <button
                          onClick={() => openLongitudinal(item)}
                          disabled={!monitoringRecords.some((record) => record.case_id === item.case_id)}
                          style={{
                            width: "100%",
                            border: "1px solid #c7d2fe",
                            padding: "12px",
                            borderRadius: "10px",
                            background: monitoringRecords.some((record) => record.case_id === item.case_id) ? "#eef2ff" : "#f8fafc",
                            color: monitoringRecords.some((record) => record.case_id === item.case_id) ? "#4338ca" : "#94a3b8",
                            cursor: monitoringRecords.some((record) => record.case_id === item.case_id) ? "pointer" : "not-allowed",
                            fontWeight: "700",
                          }}
                        >
                          📈 Longitudinal
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
        </div>

        {/* =================================================
            SELECTED CASE
        ================================================= */}

        {selectedCase && (
          <div style={{ marginTop: "22px" }}>

            {/* CASE HEADER */}

            <div
              style={{
                background:
                  "linear-gradient(135deg,#fff,#f8fbff)",
                border:
                  "1px solid #dbe5f1",
                borderRadius: "20px",
                padding: "24px",
                marginBottom: "18px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent:
                    "space-between",
                  alignItems: "center",
                  gap: "15px",
                }}
              >
                <div>
                  <div
                    style={{
                      color: "#2563eb",
                      fontSize: "11px",
                      fontWeight: "800",
                      marginBottom: "7px",
                    }}
                  >
                    SELECTED CLINICAL CASE
                  </div>

                  <h2
                    style={{
                      margin: 0,
                      fontSize: "25px",
                      fontWeight: "800",
                    }}
                  >
                    {selectedCase.case_id}
                  </h2>
                </div>

                <button
                  onClick={closeCase}
                  style={{
                    border:
                      "1px solid #e2e8f0",
                    background: "#fff",
                    color: "#475569",
                    padding:
                      "10px 15px",
                    borderRadius: "10px",
                    cursor: "pointer",
                    fontWeight: "700",
                  }}
                >
                  ✕ Close
                </button>
              </div>
            </div>

            {/* PATIENT */}

            <Section
              title="Patient Information"
              subtitle="Registered patient details"
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(3,1fr)",
                  gap: "20px",
                }}
              >
                <InfoItem
                  label="Patient Name"
                  value={patient.name}
                />

                <InfoItem
                  label="Age"
                  value={patient.age}
                />

                <InfoItem
                  label="Gender"
                  value={patient.gender}
                />
              </div>
            </Section>

            {/* AI */}

            <Section
              title="AI Analysis"
              subtitle="AI model output for clinical review"
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(4,1fr)",
                  gap: "14px",
                }}
              >
                <InfoItem
                  label="Prediction"
                  value={
                    ai.prediction ||
                    ai.condition
                  }
                />

                <InfoItem
                  label="Confidence"
                  value={
                    ai.confidence != null
                      ? `${Number(
                          ai.confidence
                        ).toFixed(2)}%`
                      : null
                  }
                />

                <InfoItem
                  label="Risk Level"
                  value={ai.risk}
                />

                <InfoItem
                  label="Model"
                  value={ai.model}
                />
              </div>

              <div
                style={{
                  marginTop: "15px",
                  padding: "14px 16px",
                  background: "#f8fafc",
                  borderRadius: "11px",
                  fontSize: "13px",
                  color: "#475569",
                }}
              >
                <strong>
                  Model Status:
                </strong>{" "}
                {ai.cancer_status ||
                  "Not available"}
              </div>
            </Section>

            {/* ABCDE */}

            <Section
              title="Doctor ABCDE Assessment"
              subtitle="Doctor-provided clinical observations"
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(5,1fr)",
                  gap: "12px",
                }}
              >
                {[
                  ["A", "Asymmetry"],
                  ["B", "Border"],
                  ["C", "Color"],
                  ["D", "Diameter"],
                  ["E", "Evolution"],
                ].map(
                  ([key, label]) => (
                    <div
                      key={key}
                      style={{
                        border:
                          "1px solid #e2e8f0",
                        borderRadius: "14px",
                        padding: "17px",
                      }}
                    >
                      <div
                        style={{
                          width: "34px",
                          height: "34px",
                          borderRadius: "10px",
                          background:
                            "#eff6ff",
                          color: "#2563eb",
                          display: "flex",
                          alignItems:
                            "center",
                          justifyContent:
                            "center",
                          fontWeight: "800",
                          marginBottom:
                            "10px",
                        }}
                      >
                        {key}
                      </div>

                      <div
                        style={{
                          fontSize: "11px",
                          color: "#64748b",
                          fontWeight: "700",
                        }}
                      >
                        {label}
                      </div>

                      <div
                        style={{
                          marginTop: "8px",
                          fontSize: "13px",
                          fontWeight: "600",
                        }}
                      >
                        {abcde[key] ||
                          "Not provided"}
                      </div>
                    </div>
                  )
                )}
              </div>
            </Section>

            {/* SUMMARY */}

            <Section
              title="AI Case Summary"
              subtitle="Generated clinical documentation"
            >
              <div
                style={{
                  background: "#f8fafc",
                  border:
                    "1px solid #e2e8f0",
                  borderRadius: "13px",
                  padding: "20px",
                  whiteSpace: "pre-wrap",
                  lineHeight: "1.8",
                  color: "#475569",
                  fontSize: "14px",
                }}
              >
                {selectedCase.ai_case_summary ||
                  "AI Case Summary not available."}
              </div>
            </Section>

            {/* =================================================
                DOCTOR CLINICAL REVIEW
            ================================================= */}

            <Section
              title="Doctor Clinical Review"
              subtitle="Clinical annotation, notes and advice"
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(3,1fr)",
                  gap: "14px",
                }}
              >

                {/* ANNOTATE */}

                <button
                  onClick={openAnnotation}
                  style={{
                    border:
                      "1px solid #dbeafe",
                    background: "#eff6ff",
                    padding: "18px",
                    borderRadius: "13px",
                    cursor: "pointer",
                    color: "#1d4ed8",
                    fontWeight: "700",
                    fontSize: "14px",
                  }}
                >
                  🖊️ Annotate Image
                </button>

                {/* NOTES */}

                <button
                  onClick={() => {
                    setDoctorNotes(
                      selectedCase.doctor_notes ||
                        ""
                    );

                    setModal("notes");
                  }}
                  style={{
                    border:
                      "1px solid #ede9fe",
                    background: "#f5f3ff",
                    padding: "18px",
                    borderRadius: "13px",
                    cursor: "pointer",
                    color: "#6d28d9",
                    fontWeight: "700",
                    fontSize: "14px",
                  }}
                >
                  📝 Doctor Notes
                </button>

                {/* ADVICE */}

                <button
                  onClick={() => {
                    setDoctorAdvice(
                      selectedCase.doctor_advice ||
                        ""
                    );

                    setModal("advice");
                  }}
                  style={{
                    border:
                      "1px solid #d1fae5",
                    background: "#ecfdf5",
                    padding: "18px",
                    borderRadius: "13px",
                    cursor: "pointer",
                    color: "#047857",
                    fontWeight: "700",
                    fontSize: "14px",
                  }}
                >
                  💬 Doctor Advice
                </button>
              </div>

              {/* SAVED NOTES */}

              {selectedCase.doctor_notes && (
                <div
                  style={{
                    marginTop: "18px",
                    padding: "16px",
                    background: "#faf5ff",
                    border:
                      "1px solid #e9d5ff",
                    borderRadius: "12px",
                  }}
                >
                  <strong
                    style={{
                      color: "#6d28d9",
                    }}
                  >
                    📝 Saved Doctor Notes
                  </strong>

                  <p
                    style={{
                      margin:
                        "8px 0 0",
                      whiteSpace:
                        "pre-wrap",
                      color:
                        "#475569",
                      fontSize:
                        "13px",
                    }}
                  >
                    {selectedCase.doctor_notes}
                  </p>
                </div>
              )}

              {/* SAVED ADVICE */}

              {selectedCase.doctor_advice && (
                <div
                  style={{
                    marginTop: "14px",
                    padding: "16px",
                    background: "#ecfdf5",
                    border:
                      "1px solid #bbf7d0",
                    borderRadius: "12px",
                  }}
                >
                  <strong
                    style={{
                      color: "#047857",
                    }}
                  >
                    💬 Saved Doctor Advice
                  </strong>

                  <p
                    style={{
                      margin:
                        "8px 0 0",
                      whiteSpace:
                        "pre-wrap",
                      color:
                        "#475569",
                      fontSize:
                        "13px",
                    }}
                  >
                    {selectedCase.doctor_advice}
                  </p>
                </div>
              )}

              {/* START REVIEW */}

              <button
                onClick={startDoctorReview}
                style={{
                  width: "100%",
                  marginTop: "18px",
                  border: "none",
                  padding: "15px",
                  borderRadius: "12px",
                  background:
                    "linear-gradient(135deg,#0f172a,#1e3a8a)",
                  color: "#fff",
                  cursor: "pointer",
                  fontWeight: "800",
                  fontSize: "14px",
                  boxShadow:
                    "0 8px 20px rgba(30,58,138,0.18)",
                }}
              >
                Start Doctor Review →
              </button>
            </Section>

            {/* DISCLAIMER */}

            <div
              style={{
                background: "#fffbeb",
                border:
                  "1px solid #fde68a",
                borderRadius: "13px",
                padding: "15px 18px",
                color: "#92400e",
                fontSize: "12px",
                lineHeight: "1.6",
                marginBottom: "30px",
              }}
            >
              <strong>
                Clinical Review Notice:
              </strong>{" "}
              AI output is a probabilistic model
              prediction and is not a final diagnosis.
              Final clinical assessment and management
              remain with the qualified physician.
            </div>
          </div>
        )}
      </div>
        )}
      </div>

      {/* =====================================================
          NOTES MODAL
      ===================================================== */}

      {modal === "notes" && (
        <Modal
          title="📝 Doctor Notes"
          onClose={() => setModal(null)}
        >
          <p
            style={{
              color: "#64748b",
              fontSize: "13px",
              marginTop: 0,
            }}
          >
            Add clinical observations or internal
            review notes for this case.
          </p>

          <textarea
            value={doctorNotes}
            onChange={(event) =>
              setDoctorNotes(
                event.target.value
              )
            }
            placeholder="Enter doctor notes..."
            rows={9}
            style={{
              width: "100%",
              boxSizing: "border-box",
              resize: "vertical",
              padding: "14px",
              border:
                "1px solid #cbd5e1",
              borderRadius: "12px",
              outline: "none",
              fontFamily: "inherit",
              fontSize: "14px",
              lineHeight: "1.6",
            }}
          />

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "10px",
              marginTop: "15px",
            }}
          >
            <button
              onClick={() =>
                setModal(null)
              }
              style={{
                padding:
                  "11px 18px",
                borderRadius: "10px",
                border:
                  "1px solid #cbd5e1",
                background: "#fff",
                cursor: "pointer",
                fontWeight: "700",
              }}
            >
              Cancel
            </button>

            <button
              onClick={saveDoctorNotes}
              disabled={savingNotes}
              style={{
                padding:
                  "11px 20px",
                borderRadius: "10px",
                border: "none",
                background: "#6d28d9",
                color: "#fff",
                cursor:
                  savingNotes
                    ? "not-allowed"
                    : "pointer",
                fontWeight: "700",
              }}
            >
              {savingNotes
                ? "Saving..."
                : "Save Notes"}
            </button>
          </div>
        </Modal>
      )}

      {/* =====================================================
          ADVICE MODAL
      ===================================================== */}

      {modal === "advice" && (
        <Modal
          title="💬 Doctor Advice"
          onClose={() => setModal(null)}
        >
          <p
            style={{
              color: "#64748b",
              fontSize: "13px",
              marginTop: 0,
            }}
          >
            Add the doctor's clinical advice or
            follow-up instructions.
          </p>

          <textarea
            value={doctorAdvice}
            onChange={(event) =>
              setDoctorAdvice(
                event.target.value
              )
            }
            placeholder="Enter doctor advice..."
            rows={9}
            style={{
              width: "100%",
              boxSizing: "border-box",
              resize: "vertical",
              padding: "14px",
              border:
                "1px solid #cbd5e1",
              borderRadius: "12px",
              outline: "none",
              fontFamily: "inherit",
              fontSize: "14px",
              lineHeight: "1.6",
            }}
          />

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "10px",
              marginTop: "15px",
            }}
          >
            <button
              onClick={() =>
                setModal(null)
              }
              style={{
                padding:
                  "11px 18px",
                borderRadius: "10px",
                border:
                  "1px solid #cbd5e1",
                background: "#fff",
                cursor: "pointer",
                fontWeight: "700",
              }}
            >
              Cancel
            </button>

            <button
              onClick={saveDoctorAdvice}
              disabled={savingAdvice}
              style={{
                padding:
                  "11px 20px",
                borderRadius: "10px",
                border: "none",
                background: "#047857",
                color: "#fff",
                cursor:
                  savingAdvice
                    ? "not-allowed"
                    : "pointer",
                fontWeight: "700",
              }}
            >
              {savingAdvice
                ? "Saving..."
                : "Save Advice"}
            </button>
          </div>
        </Modal>
      )}

      {/* =====================================================
          IMAGE ANNOTATION MODAL
      ===================================================== */}

      {modal === "annotation" && (
        <Modal
          title="🖊️ Clinical Image Annotation"
          onClose={() =>
            setModal(null)
          }
          width="900px"
        >
          <div
            style={{
              background: "#f8fafc",
              border:
                "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "12px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                position: "relative",
                display: "inline-block",
                maxWidth: "100%",
                overflow: "hidden",
                borderRadius: "10px",
              }}
            >
              <img
                ref={imageRef}
                src={annotationImage}
                alt="Clinical lesion"
                crossOrigin="anonymous"
                onLoad={setupCanvas}
                style={{
                  display: "block",
                  maxWidth: "100%",
                  maxHeight: "60vh",
                  objectFit: "contain",
                }}
              />

              <canvas
                ref={canvasRef}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  cursor: "crosshair",
                  touchAction: "none",
                }}
              />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent:
                "space-between",
              alignItems: "center",
              marginTop: "15px",
              gap: "10px",
            }}
          >
            <button
              onClick={clearAnnotation}
              style={{
                padding:
                  "11px 18px",
                borderRadius: "10px",
                border:
                  "1px solid #fecaca",
                background: "#fef2f2",
                color: "#dc2626",
                cursor: "pointer",
                fontWeight: "700",
              }}
            >
              🗑️ Clear
            </button>

            <div
              style={{
                display: "flex",
                gap: "10px",
              }}
            >
              <button
                onClick={() =>
                  setModal(null)
                }
                style={{
                  padding:
                    "11px 18px",
                  borderRadius: "10px",
                  border:
                    "1px solid #cbd5e1",
                  background: "#fff",
                  cursor: "pointer",
                  fontWeight: "700",
                }}
              >
                Cancel
              </button>

              <button
                onClick={saveAnnotation}
                disabled={savingAnnotation}
                style={{
                  padding:
                    "11px 20px",
                  borderRadius: "10px",
                  border: "none",
                  background: "#2563eb",
                  color: "#fff",
                  cursor:
                    savingAnnotation
                      ? "not-allowed"
                      : "pointer",
                  fontWeight: "700",
                }}
              >
                {savingAnnotation
                  ? "Saving..."
                  : "💾 Save Annotation"}
              </button>
            </div>
          </div>

          <p
            style={{
              fontSize: "12px",
              color: "#94a3b8",
              marginBottom: 0,
            }}
          >
            Draw directly over the clinical image
            to mark an area for professional review.
          </p>
        </Modal>
      )}
    </div>
  );
}

export default DoctorDashboard;