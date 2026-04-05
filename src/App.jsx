import { useState } from "react";
import ClientDashboard from "./ClientDashboard";
import AdminDashboard from "./AdminDashboard";
import IntakeFlow from "./IntakeFlow";

const TABS = [
  { key: "client", label: "Client Dashboard", component: ClientDashboard },
  { key: "admin", label: "Admin Dashboard", component: AdminDashboard },
  { key: "intake", label: "New Intake", component: IntakeFlow },
];

export default function App() {
  const [active, setActive] = useState("client");
  const ActiveView = TABS.find((t) => t.key === active).component;

  return (
    <div style={{ minHeight: "100vh", background: "#F9FAFB" }}>
      <nav
        style={{
          position: "sticky",
          top: 0,
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          gap: 24,
          padding: "0 32px",
          height: 56,
          background: "#0F172A",
          borderBottom: "1px solid #1E293B",
        }}
      >
        <span
          style={{
            fontWeight: 700,
            fontSize: 15,
            color: "#FFFFFF",
            letterSpacing: "-0.01em",
            marginRight: 16,
          }}
        >
          Get More Hours
        </span>

        <div style={{ display: "flex", gap: 4 }}>
          {TABS.map((tab) => {
            const isActive = active === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActive(tab.key)}
                style={{
                  padding: "6px 16px",
                  fontSize: 13,
                  fontWeight: 600,
                  fontFamily: "inherit",
                  borderRadius: 6,
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.15s",
                  background: isActive ? "#1E40AF" : "transparent",
                  color: isActive ? "#FFFFFF" : "#9CA3AF",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      <ActiveView />
    </div>
  );
}
