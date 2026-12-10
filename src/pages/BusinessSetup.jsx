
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

                {/* Brand */}
                <div style={styles.brand}>
                    <div style={styles.logo}>G</div>

                    <h1 style={styles.heading}>
                        GST<span style={{ color: "#16a085" }}>Flow</span>
                    </h1>

                    <p style={styles.subtitle}>
                        GST MANAGEMENT SYSTEM
                    </p>
                </div>

                {/* Page Heading */}
                <div style={styles.header}>
                    <h2 style={styles.title}>
                        Set Up Your Business
                    </h2>

                    <p style={styles.description}>
                        Register your business to create your
                        personalized GSTFlow workspace.
                    </p>
                </div>

                {/* Business Form */}
                <form onSubmit={handleSubmit}>

                    <label style={styles.label}>
                        Business Name
                    </label>

                    <input
                        type="text"
                        placeholder="Enter your business name"
                        value={businessName}
                        onChange={(e) =>
                            setBusinessName(e.target.value)
                        }
                        required
                        maxLength={150}
                        style={styles.input}
                    />

                    <label style={styles.label}>
                        Business Owner Name
                    </label>

                    <input
                        type="text"
                        placeholder="Enter business owner's name"
                        value={ownerName}
                        onChange={(e) =>
                            setOwnerName(e.target.value)
                        }
                        required
                        maxLength={150}
                        style={styles.input}
                    />

                    {error && (
                        <p style={styles.error}>
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            ...styles.button,
                            opacity: loading ? 0.7 : 1,
                            cursor: loading ? "not-allowed" : "pointer"
                        }}
                    >
                        {loading
                            ? "Creating Workspace..."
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
        padding: "25px 20px",
        boxSizing: "border-box"
    },

    card: {
        width: "100%",
        maxWidth: "420px",
        background: "#ffffff",
        padding: "35px",
        borderRadius: "16px",
        boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
        boxSizing: "border-box"
    },

    brand: {
        textAlign: "center",
        marginBottom: "32px"
    },

    logo: {
        width: "48px",
        height: "48px",
        background: "#16a085",
        color: "#ffffff",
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
        fontSize: "38px",
        fontWeight: "700",
        color: "#1e293b",
        lineHeight: "1.2"
    },

    subtitle: {
        textAlign: "center",
        color: "#64748b",
        fontSize: "11px",
        letterSpacing: "1.5px",
        margin: "5px 0 0"
    },

    header: {
        marginBottom: "25px"
    },

    title: {
        color: "#1e293b",
        fontSize: "23px",
        fontWeight: "700",
        margin: "0 0 9px",
        textAlign: "center"
    },

    description: {
        color: "#64748b",
        fontSize: "14px",
        lineHeight: "1.6",
        textAlign: "center",
        margin: "0"
    },

    label: {
        display: "block",
        fontSize: "13px",
        fontWeight: "600",
        color: "#334155",
        marginBottom: "8px"
    },

    input: {
        width: "100%",
        boxSizing: "border-box",
        padding: "13px",
        border: "1px solid #cbd5e1",
        borderRadius: "7px",
        marginBottom: "20px",
        fontSize: "14px",
        outline: "none",
        background: "#ffffff",
        color: "#1e293b"
    },

    button: {
        width: "100%",
        padding: "14px",
        background: "#16a085",
        color: "#ffffff",
        border: "none",
        borderRadius: "7px",
        fontSize: "15px",
        fontWeight: "600",
        cursor: "pointer",
        marginTop: "8px",
        transition: "background 0.2s ease"
    },

    error: {
        color: "#dc2626",
        background: "#fef2f2",
        padding: "11px",
        borderRadius: "7px",
        fontSize: "13px",
        marginBottom: "12px"
    },

    footer: {
        textAlign: "center",
        color: "#94a3b8",
        fontSize: "11px",
        marginTop: "28px",
        marginBottom: "0"
    }
};

export default BusinessSetup;
