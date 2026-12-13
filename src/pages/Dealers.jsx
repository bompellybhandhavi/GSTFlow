
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

function Dealers({ business }) {
    const [dealerName, setDealerName] = useState("");
    const [gstNumber, setGstNumber] = useState("");
    const [placeOfSupply, setPlaceOfSupply] = useState("");

    const [dealers, setDealers] = useState([]);
    const [editingId, setEditingId] = useState(null);

    const isValid =
        dealerName.trim() !== "" &&
        gstNumber.trim() !== "" &&
        placeOfSupply.trim() !== "";

    // Load dealers belonging to the current business
    useEffect(() => {
        let active = true;

        async function loadDealers() {
            if (!business?.id) {
                setDealers([]);
                return;
            }

            const { data, error } = await supabase
                .from("dealers")
                .select("*")
                .eq("business_id", business.id)
                .order("id", { ascending: true });

            if (error) {
                console.error("Error loading dealers:", error);
                return;
            }

            if (active) {
                setDealers(data || []);
            }
        }

        loadDealers();

        return () => {
            active = false;
        };
    }, [business?.id]);

    // Add new dealer
    async function addDealer() {
        if (!isValid || !business?.id) return;
        const { data: { user } } = await supabase.auth.getUser();

        console.log("Logged-in user ID:", user?.id);
        console.log("Business ID:", business?.id);
        console.log("Business details:", business);

        const { data, error } = await supabase
            .from("dealers")
            .insert([
                {
                    dealer_name: dealerName.trim(),
                    gst_number: gstNumber.trim(),
                    place_of_supply: placeOfSupply.trim(),
                    business_id: business.id
                }
            ])
            .select()
            .single();

        if (error) {
            console.error("Supabase Error:", error);
            alert("Error: " + error.message);
            return;
        }

        setDealers((previous) => [...previous, data]);

        alert("Dealer added successfully!");

        clearForm();
    }

    // Start editing dealer
    function startEdit(dealer) {
        setEditingId(dealer.id);
        setDealerName(dealer.dealer_name);
        setGstNumber(dealer.gst_number);
        setPlaceOfSupply(dealer.place_of_supply);
    }

    // Update dealer
    async function updateDealer() {
        if (!isValid || !business?.id) return;

        const { data, error } = await supabase
            .from("dealers")
            .update({
                dealer_name: dealerName.trim(),
                gst_number: gstNumber.trim(),
                place_of_supply: placeOfSupply.trim()
            })
            .eq("id", editingId)
            .eq("business_id", business.id)
            .select()
            .single();

        if (error) {
            console.error("Supabase Error:", error);
            alert("Error: " + error.message);
            return;
        }

        setDealers((previous) =>
            previous.map((dealer) =>
                dealer.id === editingId ? data : dealer
            )
        );

        alert("Dealer updated successfully!");

        clearForm();
    }

    // Delete dealer
    async function deleteDealer(id) {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this dealer?"
        );

        if (!confirmDelete) return;

        const { error } = await supabase
            .from("dealers")
            .delete()
            .eq("id", id)
            .eq("business_id", business.id);

        if (error) {
            console.error("Supabase Error:", error);
            alert("Error: " + error.message);
            return;
        }

        setDealers((previous) =>
            previous.filter((dealer) => dealer.id !== id)
        );

        if (editingId === id) {
            clearForm();
        }

        alert("Dealer deleted successfully!");
    }

    // Clear form
    function clearForm() {
        setDealerName("");
        setGstNumber("");
        setPlaceOfSupply("");
        setEditingId(null);
    }

    if (!business?.id) {
        return (
            <div className="dealers-page">
                <main className="dealers-content">
                    <p>Business information is not available.</p>
                </main>
            </div>
        );
    }

    return (
        <div className="dealers-page">

            <main className="dealers-content">

                <h2>Dealer Details</h2>

                <p className="subtitle">
                    Add and manage your dealer information
                </p>

                <div className="dealer-form-card">

                    <h3>
                        {editingId === null
                            ? "Add New Dealer"
                            : "Edit Dealer"}
                    </h3>

                    <div className="form-grid">

                        <div className="input-group">
                            <label>Dealer Name</label>

                            <input
                                type="text"
                                placeholder="Enter dealer name"
                                value={dealerName}
                                onChange={(e) =>
                                    setDealerName(e.target.value)
                                }
                            />
                        </div>

                        <div className="input-group">
                            <label>GST Number</label>

                            <input
                                type="text"
                                placeholder="Enter GST number"
                                value={gstNumber}
                                onChange={(e) =>
                                    setGstNumber(e.target.value)
                                }
                            />
                        </div>

                        <div className="input-group">
                            <label>Place of Supply</label>

                            <input
                                type="text"
                                placeholder="Enter place of supply"
                                value={placeOfSupply}
                                onChange={(e) =>
                                    setPlaceOfSupply(e.target.value)
                                }
                            />
                        </div>

                    </div>

                    <div className="form-buttons">

                        {editingId === null ? (
                            <button
                                className="add-button"
                                onClick={addDealer}
                                disabled={!isValid}
                            >
                                Add Dealer
                            </button>
                        ) : (
                            <>
                                <button
                                    className="update-button"
                                    onClick={updateDealer}
                                    disabled={!isValid}
                                >
                                    Update Dealer
                                </button>

                                <button
                                    className="cancel-button"
                                    onClick={clearForm}
                                >
                                    Cancel
                                </button>
                            </>
                        )}

                    </div>

                </div>

                <div className="dealers-table-card">

                    <h3>Saved Dealers</h3>

                    {dealers.length === 0 ? (
                        <p className="no-dealers">
                            No dealers added yet.
                        </p>
                    ) : (
                        <div className="table-container">

                            <table>

                                <thead>
                                    <tr>
                                        <th>Dealer Name</th>
                                        <th>GST Number</th>
                                        <th>Place of Supply</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {dealers.map((dealer) => (

                                        <tr key={dealer.id}>

                                            <td>
                                                {dealer.dealer_name}
                                            </td>

                                            <td>
                                                {dealer.gst_number}
                                            </td>

                                            <td>
                                                {dealer.place_of_supply}
                                            </td>

                                            <td className="actions">

                                                <button
                                                    className="edit-button"
                                                    onClick={() =>
                                                        startEdit(dealer)
                                                    }
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="delete-button"
                                                    onClick={() =>
                                                        deleteDealer(dealer.id)
                                                    }
                                                >
                                                    Delete
                                                </button>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>
                    )}

                </div>

            </main>

        </div>
    );
}

export default Dealers;
