
import { useState } from "react";
import Dashboard from "./pages/Dashboard";
import Dealers from "./pages/Dealers";
import GSTRecords from "./pages/GSTRecords";
import Reports from "./pages/Reports";
import "./App.css";

function App() {
    const [page, setPage] = useState("dashboard");

    const navigation = [
        { id: "dashboard", icon: "⌂", label: "Dashboard" },
        { id: "dealers", icon: "♧", label: "Dealers" },
        { id: "gst-records", icon: "▤", label: "GST Records" },
        { id: "reports", icon: "▥", label: "Reports" },
        { id: "settings", icon: "⚙", label: "Settings" }
    ];

    const pageTitles = {
        dashboard: "Dashboard",
        dealers: "Dealer Management",
        "gst-records": "GST Records",
        reports: "Reports",
        settings: "Settings"
    };

    return (
        <div className="app-container">

            <aside className="sidebar">

                <div className="sidebar-header">
                    <div className="brand-mark">G</div>
                    <div className="brand-text">
                        <h2>GST<span>Flow</span></h2>
                        <p>MANAGEMENT SYSTEM</p>
                    </div>
                </div>

                <div className="sidebar-section-label">
                    WORKSPACE
                </div>

                <nav className="sidebar-nav">
                    {navigation.map((item) => (
                        <button
                            key={item.id}
                            className={page === item.id ? "active" : ""}
                            onClick={() => setPage(item.id)}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            <span>{item.label}</span>
                            {page === item.id && (
                                <span className="nav-active-indicator" />
                            )}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="sidebar-footer-icon">✓</div>
                    <div>
                        <strong>GST Workspace</strong>
                        <p>Version 1.0.0</p>
                    </div>
                </div>

            </aside>

            <div className="main-area">

                

                <div className="page-content">
                    {page === "dashboard" && (
                        <Dashboard
                            onOpenDealers={() => setPage("dealers")}
                        />
                    )}

                    {page === "dealers" && <Dealers />}

                    {page === "gst-records" && <GSTRecords />}

                    {page === "reports" && <Reports />}

                    {page === "settings" && (
                        <div className="placeholder-page">
                            <div className="placeholder-icon">⚙</div>
                            <h2>Settings</h2>
                            <p>
                                Settings section coming soon.
                            </p>
                        </div>
                    )}
                </div>

            </div>

        </div>
    );
}

export default App;
