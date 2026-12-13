
import { useEffect, useState } from "react";

import Dashboard from "./pages/Dashboard";
import Dealers from "./pages/Dealers";
import GSTRecords from "./pages/GSTRecords";
import Reports from "./pages/Reports";
import Auth from "./pages/Auth";
import BusinessSetup from "./pages/BusinessSetup";

import { supabase } from "./supabaseClient";
import "./App.css";

function App() {
    const [session, setSession] = useState(null);
    const [business, setBusiness] = useState(null);

    const [authLoading, setAuthLoading] = useState(true);
    const [businessLoading, setBusinessLoading] = useState(true);

    const [logoutLoading, setLogoutLoading] = useState(false);
    const [logoutError, setLogoutError] = useState("");

    const [page, setPage] = useState("dashboard");
    const [businessError, setBusinessError] = useState("");

    // Check existing login session
    useEffect(() => {
        supabase.auth.getSession().then(({ data, error }) => {
            if (error) {
                console.error("Session error:", error.message);
            }

            setSession(data?.session ?? null);
            setAuthLoading(false);
        });

        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange((_event, newSession) => {
            setSession(newSession);
        });

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    // Fetch business details
    useEffect(() => {
        let active = true;

        const fetchBusiness = async () => {
            setBusiness(null);
            setBusinessError("");

            if (!session?.user) {
                setBusinessLoading(false);
                return;
            }

            setBusinessLoading(true);

            try {
                const { data, error } = await supabase
                    .from("businesses")
                    .select("id, owner_id, business_name, owner_name")
                    .eq("owner_id", session.user.id)
                    .maybeSingle();

                if (error) throw error;

                if (active) {
                    setBusiness(data);
                }
            } catch (err) {
                if (active) {
                    setBusinessError(err.message);
                }
            } finally {
                if (active) {
                    setBusinessLoading(false);
                }
            }
        };

        fetchBusiness();

        return () => {
            active = false;
        };
    }, [session]);

    // Logout function
    const handleLogout = async () => {
        setLogoutLoading(true);
        setLogoutError("");

        try {
            const { error } = await supabase.auth.signOut();

            if (error) throw error;

            setBusiness(null);
            setPage("dashboard");
        } catch (err) {
            setLogoutError(err.message);
        } finally {
            setLogoutLoading(false);
        }
    };

    const navigation = [
        { id: "dashboard", icon: "⌂", label: "Dashboard" },
        { id: "dealers", icon: "♧", label: "Dealers" },
        { id: "gst-records", icon: "▤", label: "GST Records" },
        { id: "reports", icon: "▥", label: "Reports" },
        { id: "settings", icon: "⚙", label: "Settings" }
    ];

    // Loading screen
    if (authLoading) {
        return (
            <div className="auth-loading">
                Loading GSTFlow...
            </div>
        );
    }

    // Show Login / Signup
    if (!session) {
        return (
            <Auth
                onAuthSuccess={(newSession) => {
                    setSession(newSession);
                }}
            />
        );
    }

    // Business loading
    if (businessLoading) {
        return (
            <div className="auth-loading">
                Loading your business workspace...
            </div>
        );
    }

    // Business loading error
    if (businessError) {
        return (
            <div className="auth-loading">
                <h3>Unable to load your business</h3>
                <p>{businessError}</p>
                <button onClick={() => window.location.reload()}>
                    Retry
                </button>
            </div>
        );
    }

    // Business registration
    if (!business) {
        return (
            <BusinessSetup
                user={session.user}
                onComplete={(newBusiness) => {
                    setBusiness(newBusiness);
                }}
            />
        );
    }

    // Main application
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
                            <span className="nav-icon">
                                {item.icon}
                            </span>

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
                        <strong>{business.business_name}</strong>
                        <p>Version 1.0.0</p>
                    </div>
                </div>

                {logoutError && (
                    <p style={{
                        color: "#dc2626",
                        fontSize: "12px",
                        padding: "5px 12px"
                    }}>
                        {logoutError}
                    </p>
                )}

                <button
                    onClick={handleLogout}
                    disabled={logoutLoading}
                    style={{
                        width: "100%",
                        padding: "12px 16px",
                        marginTop: "12px",
                        background: "#fff1f2",
                        color: "#dc2626",
                        border: "1px solid #fecdd3",
                        borderRadius: "8px",
                        cursor: logoutLoading ? "not-allowed" : "pointer",
                        fontSize: "14px",
                        fontWeight: "600",
                        opacity: logoutLoading ? 0.6 : 1
                    }}
                >
                    {logoutLoading ? "Logging out..." : "↪ Logout"}
                </button>

            </aside>

            <div className="main-area">

                <div className="page-content">

                    {page === "dashboard" && (
                        <Dashboard
                            onOpenDealers={() => setPage("dealers")}
                        />
                    )}

                    {page === "dealers" && <Dealers business={business} />}

                    {page === "gst-records" && <GSTRecords />}

                    {page === "reports" && <Reports />}

                    {page === "settings" && (
                        <div className="placeholder-page">
                            <div className="placeholder-icon">⚙</div>
                            <h2>Settings</h2>
                            <p>Settings section coming soon.</p>
                        </div>
                    )}

                </div>

            </div>

        </div>
    );
}

export default App;
