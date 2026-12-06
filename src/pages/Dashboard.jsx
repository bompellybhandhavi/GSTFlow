
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

function Dashboard({ onOpenDealers }) {
    const [dealerCount, setDealerCount] = useState(0);
    const [loading, setLoading] = useState(true);

    const getGreeting = () => {
        const hour = new Date().getHours();

        if (hour >= 5 && hour < 12) {
            return "Good Morning ☀️";
        } else if (hour >= 12 && hour < 17) {
            return "Good Afternoon 🌤️";
        } else {
            return "Good Evening 🌙";
        }
    };

    const [greeting, setGreeting] = useState(getGreeting);

    async function getDealerCount() {
        const { count, error } = await supabase
            .from("dealers")
            .select("*", { count: "exact", head: true });

        if (error) {
            console.error("Error getting dealer count:", error);
            setLoading(false);
            return;
        }

        setDealerCount(count || 0);
        setLoading(false);
    }

    useEffect(() => {
        getDealerCount();

        const interval = setInterval(() => {
            setGreeting(getGreeting());
        }, 60000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="dashboard">

            <main className="dashboard-content">

                {/* Welcome Section */}
                <section className="welcome-banner">

                    <div className="welcome-text">
                        <span className="welcome-label">
                            GST MANAGEMENT SYSTEM
                        </span>

                        <h1>{greeting}!</h1>

                        <p>
                            Welcome to your dashboard. Manage your dealers
                            and GST records efficiently in one place.
                        </p>
                    </div>

                    <div className="welcome-icon">
                        📊
                    </div>

                </section>

                <section className="dashboard-cards">
                {/* Statistics */}
                <div className="stats-container">

                    <div className="stat-card">

                        <div className="stat-icon">
                            👥
                        </div>

                        <div className="stat-details">
                            <p className="stat-title">
                                Total Dealers
                            </p>

                            <h3>
                                {loading ? "..." : dealerCount}
                            </h3>

                            <p className="stat-description">
                                Registered dealers
                            </p>
                        </div>

                    </div>

                </div>


                <div className="dashboard-card">

                    <div className="management-icon">
                        👥
                    </div>

                    <div className="management-info">
                        <h3>Dealer Management</h3>

                        <p>
                            Add, view, edit and delete dealer information,
                            including GST numbers and place of supply.
                        </p>

                        <button onClick={onOpenDealers}>
                            Manage Dealers
                            <span> →</span>
                        </button>
                    </div>

                </div>
                </section>

            </main>

        </div>
    );
}

export default Dashboard;
