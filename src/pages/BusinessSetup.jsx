
import { useState } from "react";
import { supabase } from "../supabaseClient";

function BusinessSetup({ user, onComplete }) {
    const [businessName, setBusinessName] = useState("");
    const [ownerName, setOwnerName] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const { data, error } = await supabase
                .from("businesses")
                .insert([
                    {
                        owner_id: user.id,
                        business_name: businessName.trim(),
                        owner_name: ownerName.trim()
                    }
                ])
                .select()
                .single();

            if (error) throw error;

            onComplete(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <div style={styles.logo}>G</div>

                <h1 style={styles.heading}>
                    GST<span style={{ color: "#16a085" }}>Flow</span>
                </h1>

                <p style={styles.subtitle}>
                    BUSINESS REGISTRATION
                </p>

                <h2 style={styles.title}>
                    Set Up Your Business
                </h2>

                <p style={styles.description}>
                    Enter your business details to create your GST workspace.
                </p>

                <form onSubmit={handleSubmit}>
                    <label style={styles.label}>
                        Business Name
                    </label>

                    <input
                        type="text"
                        placeholder="Enter business name"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        required
                        maxLength={150}
                        style={styles.input}
                    />

                    <label style={styles.label}>
                        Business Owner Name
                    </label>

                    <input
                        type="text"
                        placeholder="Enter owner name"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        required
                        maxLength={150}
                        style={styles.input}
                    />

                    {error && (
                        <p style={styles.error}>{error}</p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        style={styles.button}
                    >
                        {loading
                            ? "Registering..."
                            : "Register Business"}
                    </button>
                </form>

                <p style={styles.footer}>
                    © 2026 GSTFlow. All rights reserved.
                </p>
            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f1f5f9",
        padding: "20px"
    },
    card: {
        width: "100%",
        maxWidth: "420px",
        background: "#ffffff",
        padding: "35px",
        borderRadius: "14px",
        boxShadow: "0 8px 30px rgba(0,0,0,0.08)"
    },
    logo: {
        width: "48px",
        height: "48px",
        background: "#16a085",
        color: "white",
        borderRadius: "12px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "25px",
        fontWeight: "bold",
        margin: "0 auto 12px"
    },
    heading: {
        textAlign: "center",
        margin: "0",
        color: "#1e293b"
    },
    subtitle: {
        textAlign: "center",
        color: "#64748b",
        fontSize: "12px",
        letterSpacing: "1px",
        marginBottom: "30px"
    },
    title: {
        color: "#1e293b",
        fontSize: "23px"
    },
    description: {
        color: "#64748b",
        fontSize: "14px",
        marginBottom: "25px"
    },
    label: {
        display: "block",
        fontSize: "13px",
        fontWeight: "600",
        color: "#334155",
        marginBottom: "7px"
    },
    input: {
        width: "100%",
        boxSizing: "border-box",
        padding: "12px",
        border: "1px solid #cbd5e1",
        borderRadius: "7px",
        marginBottom: "20px",
        fontSize: "14px"
    },
    button: {
        width: "100%",
        padding: "13px",
        background: "#16a085",
        color: "white",
        border: "none",
        borderRadius: "7px",
        fontSize: "15px",
        fontWeight: "600",
        cursor: "pointer",
        marginTop: "8px"
    },
    error: {
        color: "#dc2626",
        background: "#fef2f2",
        padding: "10px",
        borderRadius: "6px",
        fontSize: "13px"
    },
    footer: {
        textAlign: "center",
        color: "#94a3b8",
        fontSize: "11px",
        marginTop: "25px"
    }
};

export default BusinessSetup;
