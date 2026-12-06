
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

function GSTRecords() {
    const [dealers, setDealers] = useState([]);
    const [records, setRecords] = useState([]);

    const [selectedDealerId, setSelectedDealerId] = useState("");
    const [invoiceDate, setInvoiceDate] = useState("");
    const [invoiceNumber, setInvoiceNumber] = useState("");
    const [netInvoiceValue, setNetInvoiceValue] = useState("");
    const [gstPercentage, setGstPercentage] = useState("18");

    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);

    const gstRates = [0, 5, 12, 18];

    // Calculate GST amounts
    const netAmount = Number(netInvoiceValue) || 0;
    const gstRate = Number(gstPercentage);

    const totalGST = (netAmount * gstRate) / 100;
    const sgstAmount = totalGST / 2;
    const cgstAmount = totalGST / 2;
    const grossAmount = netAmount + totalGST;

    // Fetch dealers and GST records
    useEffect(() => {
        fetchDealers();
        fetchRecords();
    }, []);

    async function fetchDealers() {
        const { data, error } = await supabase
            .from("dealers")
            .select("*")
            .order("dealer_name");

        if (error) {
            alert("Error fetching dealers: " + error.message);
            return;
        }

        setDealers(data || []);
    }

    async function fetchRecords() {
        const { data, error } = await supabase
            .from("gst_records")
            .select(`
                *,
                dealers (
                    dealer_name,
                    gst_number,
                    place_of_supply
                )
            `)
            .order("id", { ascending: false });

        if (error) {
            alert("Error fetching GST records: " + error.message);
            return;
        }

        setRecords(data || []);
    }

    // Get records according to GST percentage
    function getCategoryRecords(rate) {
        return records.filter(
            (record) => Number(record.gst_percentage) === rate
        );
    }

    // Reset form
    function resetForm() {
        setSelectedDealerId("");
        setInvoiceDate("");
        setInvoiceNumber("");
        setNetInvoiceValue("");
        setGstPercentage("18");
        setEditingId(null);
    }

    // Save or update GST record
    async function handleSave() {
        if (
            !selectedDealerId ||
            !invoiceDate ||
            !invoiceNumber.trim() ||
            netInvoiceValue === "" ||
            Number(netInvoiceValue) < 0
        ) {
            alert("Please fill all the fields correctly.");
            return;
        }

        setLoading(true);

        const recordData = {
            dealer_id: selectedDealerId,
            invoice_date: invoiceDate,
            invoice_number: invoiceNumber.trim(),
            net_invoice_value: netAmount,
            gst_percentage: gstRate,
            sgst_amount: sgstAmount,
            cgst_amount: cgstAmount,
            total_gross_value: grossAmount
        };

        let result;

        if (editingId) {
            result = await supabase
                .from("gst_records")
                .update(recordData)
                .eq("id", editingId);
        } else {
            result = await supabase
                .from("gst_records")
                .insert([recordData]);
        }

        setLoading(false);

        if (result.error) {
            alert("Error saving GST record: " + result.error.message);
            return;
        }

        alert(
            editingId
                ? "GST record updated successfully!"
                : "GST record saved successfully!"
        );

        resetForm();
        fetchRecords();
    }

    // Edit GST record
    function handleEdit(record) {
        setEditingId(record.id);
        setSelectedDealerId(String(record.dealer_id));
        setInvoiceDate(record.invoice_date);
        setInvoiceNumber(record.invoice_number);
        setNetInvoiceValue(String(record.net_invoice_value));
        setGstPercentage(String(record.gst_percentage));

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // Delete GST record
    async function handleDelete(id) {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this GST record?"
        );

        if (!confirmDelete) return;

        const { error } = await supabase
            .from("gst_records")
            .delete()
            .eq("id", id);

        if (error) {
            alert("Error deleting GST record: " + error.message);
            return;
        }

        alert("GST record deleted successfully!");
        fetchRecords();
    }

    // Format currency
    function formatAmount(amount) {
        return Number(amount || 0).toFixed(2);
    }

    return (
        <div className="gst-records-page custom-style">

            <h2>GST Records Management</h2>

            {/* GST Record Form */}
            <div className="form-container">

                <h3>
                    {editingId ? "Edit GST Record" : "Add GST Record"}
                </h3>

                <div className="form-grid">

                    <div className="form-group">
                        <label>Select Dealer</label>

                        <select
                            value={selectedDealerId}
                            onChange={(e) =>
                                setSelectedDealerId(e.target.value)
                            }
                        >
                            <option value="">Select Dealer</option>

                            {dealers.map((dealer) => (
                                <option
                                    key={dealer.id}
                                    value={dealer.id}
                                >
                                    {dealer.dealer_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>GST Number</label>

                        <input
                            type="text"
                            value={
                                dealers.find(
                                    (dealer) =>
                                        String(dealer.id) === selectedDealerId
                                )?.gst_number || ""
                            }
                            readOnly
                        />
                    </div>

                    <div className="form-group">
                        <label>Place of Supply</label>

                        <input
                            type="text"
                            value={
                                dealers.find(
                                    (dealer) =>
                                        String(dealer.id) === selectedDealerId
                                )?.place_of_supply || ""
                            }
                            readOnly
                        />
                    </div>

                    <div className="form-group">
                        <label>Invoice Date</label>

                            <input
                                type="date"
                                value={invoiceDate}
                                onChange={(e) =>
                                setInvoiceDate(e.target.value)
                                }
                                onClick={(e) => e.target.showPicker()}
                                required
                            />
                    </div>

                    <div className="form-group">
                        <label>Invoice / Bill Number</label>

                        <input
                            type="text"
                            placeholder="Enter invoice number"
                            value={invoiceNumber}
                            onChange={(e) =>
                                setInvoiceNumber(e.target.value)
                            }
                        />
                    </div>

                    <div className="form-group">
                        <label>Net Invoice Value (Without GST)</label>

                        <input
                            type="number"
                            min="0"
                            placeholder="Enter net invoice value"
                            value={netInvoiceValue}
                            onChange={(e) =>
                                setNetInvoiceValue(e.target.value)
                            }
                        />
                    </div>

                    <div className="form-group">
                        <label>GST Percentage</label>

                        <select
                            value={gstPercentage}
                            onChange={(e) =>
                                setGstPercentage(e.target.value)
                            }
                        >
                            <option value="0">0%</option>
                            <option value="5">5%</option>
                            <option value="12">12%</option>
                            <option value="18">18%</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>SGST Amount</label>

                        <input
                            type="text"
                            value={formatAmount(sgstAmount)}
                            readOnly
                        />
                    </div>

                    <div className="form-group">
                        <label>CGST Amount</label>

                        <input
                            type="text"
                            value={formatAmount(cgstAmount)}
                            readOnly
                        />
                    </div>

                    <div className="form-group">
                        <label>Total Gross Value</label>

                        <input
                            type="text"
                            value={formatAmount(grossAmount)}
                            readOnly
                        />
                    </div>

                </div>

                <div className="form-buttons">

                    <button
                        onClick={handleSave}
                        disabled={loading}
                    >
                        {loading
                            ? "Saving..."
                            : editingId
                                ? "Update Record"
                                : "Save Record"}
                    </button>

                    <button
                        type="button"
                        onClick={resetForm}
                    >
                        Reset
                    </button>

                </div>

            </div>

            {/* Saved GST Records - Categorized Tables */}
            <div className="saved-records-section">

                <h2>Saved GST Records</h2>

                <div className="gst-categories-container">

                    {gstRates.map((rate) => {
                        const categoryRecords = getCategoryRecords(rate);

                        return (
                            <div
                                className="gst-rate-section"
                                key={rate}
                            >

                                <div className="gst-rate-header">
                                    <h3>{rate}% GST Records</h3>
                                </div>

                                {categoryRecords.length === 0 ? (

                                    <p className="gst-empty-category">
                                        No {rate}% GST records found.
                                    </p>

                                ) : (

                                    <div className="table-container">

                                        <table>

                                            <thead>
                                                <tr>
                                                    <th>S.No</th>
                                                    <th>Dealer Name</th>
                                                    <th>GST Number</th>
                                                    <th>Date</th>
                                                    <th>Invoice Number</th>
                                                    <th>Net Invoice</th>
                                                    <th>GST %</th>
                                                    <th>SGST</th>
                                                    <th>CGST</th>
                                                    <th>Gross Value</th>
                                                    <th>Place of Supply</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>

                                            <tbody>

                                                {categoryRecords.map(
                                                    (record, index) => (

                                                        <tr key={record.id}>

                                                            <td>{index + 1}</td>

                                                            <td>
                                                                {record.dealers?.dealer_name || "-"}
                                                            </td>

                                                            <td>
                                                                {record.dealers?.gst_number || "-"}
                                                            </td>

                                                            <td>
                                                                {record.invoice_date}
                                                            </td>

                                                            <td>
                                                                {record.invoice_number}
                                                            </td>

                                                            <td>
                                                                {formatAmount(record.net_invoice_value)}
                                                            </td>

                                                            <td>
                                                                {record.gst_percentage}%
                                                            </td>

                                                            <td>
                                                                {formatAmount(record.sgst_amount)}
                                                            </td>

                                                            <td>
                                                                {formatAmount(record.cgst_amount)}
                                                            </td>

                                                            <td>
                                                                {formatAmount(record.total_gross_value)}
                                                            </td>

                                                            <td>
                                                                {record.dealers?.place_of_supply || "-"}
                                                            </td>

                                                            <td>
                                                                <button
                                                                    onClick={() =>
                                                                        handleEdit(record)
                                                                    }
                                                                >
                                                                    Edit
                                                                </button>

                                                                <button
                                                                    onClick={() =>
                                                                        handleDelete(record.id)
                                                                    }
                                                                >
                                                                    Delete
                                                                </button>
                                                            </td>

                                                        </tr>

                                                    )
                                                )}

                                            </tbody>

                                        </table>

                                    </div>

                                )}

                            </div>
                        );
                    })}

                </div>

            </div>

        </div>
    );
}

export default GSTRecords;
