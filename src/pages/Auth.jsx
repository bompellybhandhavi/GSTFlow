
import { useState } from "react";
import { supabase } from "../supabaseClient";

function Auth({ onAuthSuccess }) {
    const [isSignup, setIsSignup] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (isSignup && password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        setLoading(true);

        try {
            if (isSignup) {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password
                });

                if (error) throw error;

                if (data.session) {
                    onAuthSuccess(data.session);
                } else {
                    setMessage(
                        "Registration successful! Please check your email and verify your account before logging in."
                    );
                }
            } else {
                const { data, error } =
                    await supabase.auth.signInWithPassword({
                        email,
                        password
                    });

                if (error) throw error;

                onAuthSuccess(data.session);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const switchAuthMode = () => {
        setIsSignup(!isSignup);
        setError("");
        setMessage("");
        setPassword("");
        setConfirmPassword("");
    };

    return (
        <div className="auth-page">

            <div className="auth-card">

                {/* GSTFlow Branding */}
                <div className="auth-brand">

                    <div className="auth-logo">
                        G
                    </div>

                    <h1 className="auth-brand-title">
                        GST<span>Flow</span>
                    </h1>

                    <p className="auth-brand-subtitle">
                        GST MANAGEMENT SYSTEM
                    </p>

                </div>

                {/* Authentication Heading */}
                <div className="auth-heading">

                    <h2>
                        {isSignup
                            ? "Create Your Account"
                            : "Welcome Back"}
                    </h2>

                    <p>
                        {isSignup
                            ? "Register to manage your business GST records."
                            : "Login to access your GSTFlow workspace."}
                    </p>

                </div>

                {/* Authentication Form */}
                <form
                    className="auth-form"
                    onSubmit={handleSubmit}
                >

                    <div className="auth-field">

                        <label>Email Address</label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                        />

                    </div>

                    <div className="auth-field">

                        <label>Password</label>

                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                            autoComplete={
                                isSignup ? "new-password" : "current-password"
                            }
                        />

                    </div>

                    {isSignup && (
                        <div className="auth-field">

                            <label>Confirm Password</label>

                            <input
                                type="password"
                                placeholder="Confirm your password"
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                required
                                autoComplete="new-password"
                            />

                        </div>
                    )}

                    {error && (
                        <div className="auth-message auth-error">
                            {error}
                        </div>
                    )}

                    {message && (
                        <div className="auth-message auth-success">
                            {message}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="auth-submit-button"
                    >
                        {loading
                            ? "Please wait..."
                            : isSignup
                                ? "Create Account"
                                : "Login"}
                    </button>

                </form>

                {/* Switch Login / Signup */}
                <div className="auth-switch">

                    <span>
                        {isSignup
                            ? "Already have an account?"
                            : "Don't have an account?"}
                    </span>

                    <button
                        type="button"
                        onClick={switchAuthMode}
                    >
                        {isSignup ? "Login" : "Sign Up"}
                    </button>

                </div>

                {/* Footer */}
                <div className="auth-footer">
                    © 2026 GSTFlow. All rights reserved.
                </div>

            </div>

        </div>
    );
}

export default Auth;
