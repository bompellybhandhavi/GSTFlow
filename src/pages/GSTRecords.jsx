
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

    const [loading, setLoading] = useState(false);
    const [recordsLoading, setRecordsLoading] = useState(false);
    const [editingRecordId, setEditingRecordId] = useState(null);
    const [deletingRecordId, setDeletingRecordId] = useState(null);

    const selectedDealer = dealers.find(
        (dealer) => String(dealer.id) === selectedDealerId
    );

    // GST calculations
    const netValue = Number(netInvoiceValue) || 0;
    const gstRate = Number(gstPercentage);

    const totalGST = netValue * gstRate / 100;

    const sgstAmount = Math.round((totalGST / 2) * 100) / 100;
    const cgstAmount = Math.round((totalGST / 2) * 100) / 100;

    const totalGrossValue =
        Math.round((netValue + sgstAmount + cgstAmount) * 100) / 100;

    // Date format DD-MM-YYYY
    function formatDate(date) {
        if (!date) return "";

        const [year, month, day] = date.split("-");

        return `${day}-${month}-${year}`;
    }

    // Load dealers
    async function loadDealers() {

        const { data, error } = await supabase
            .from("dealers")
            .select("id, dealer_name, gst_number, place_of_supply")
            .order("dealer_name");

        if (error) {
            alert("Unable to load dealers: " + error.message);
            return;
        }

        setDealers(data || []);
    }

    // Load GST records
    async function loadRecords() {

        setRecordsLoading(true);

        const { data, error } = await supabase
            .from("gst_records")
            .select(`
                id,
                dealer_id,
                invoice_date,
                invoice_number,
                net_invoice_value,
                gst_percentage,
                sgst_amount,
                cgst_amount,
                total_gross_value,
                dealers (
                    dealer_name,
                    gst_number,
                    place_of_supply
                )
            `)
            .order("invoice_date", { ascending: false });

        setRecordsLoading(false);

        if (error) {
            alert("Unable to load GST records: " + error.message);
            return;
        }

        setRecords(data || []);
    }

    useEffect(() => {
        loadDealers();
        loadRecords();
    }, []);

    // Reset form
    function resetForm() {

        setSelectedDealerId("");
        setInvoiceDate("");
        setInvoiceNumber("");
        setNetInvoiceValue("");
        setGstPercentage("18");
        setEditingRecordId(null);
    }

    // Edit record
    function editRecord(record) {

        setEditingRecordId(record.id);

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

    // Save or update record
    async function saveRecord() {

        if (
            !selectedDealerId ||
            !invoiceDate ||
            !invoiceNumber.trim() ||
            !netInvoiceValue
        ) {
            alert("Please fill in all mandatory fields.");
            return;
        }

        if (!Number.isFinite(netValue) || netValue <= 0) {
            alert("Net invoice value must be greater than zero.");
            return;
        }

        if (![0, 5, 12, 18].includes(gstRate)) {
            alert("Please select a valid GST percentage.");
            return;
        }

        setLoading(true);

        const recordData = {
            dealer_id: Number(selectedDealerId),
            invoice_date: invoiceDate,
            invoice_number: invoiceNumber.trim(),
            net_invoice_value: netValue,
            gst_percentage: gstRate,
            sgst_amount: sgstAmount,
            cgst_amount: cgstAmount,
            total_gross_value: totalGrossValue
        };

        let error;

        if (editingRecordId !== null) {

            const result = await supabase
                .from("gst_records")
                .update(recordData)
                .eq("id", editingRecordId);

            error = result.error;

        } else {

            const result = await supabase
                .from("gst_records")
                .insert(recordData);

            error = result.error;
        }

        setLoading(false);

        if (error) {
            alert("Unable to save record: " + error.message);
            return;
        }

        alert(
            editingRecordId !== null
                ? "GST Record updated successfully!"
                : "GST Record saved successfully!"
        );

        resetForm();
        await loadRecords();
    }

    // Delete record
    async function deleteRecord(record) {

        const confirmed = window.confirm(
            `Are you sure you want to delete invoice ${record.invoice_number}? This action cannot be undone.`
        );

        if (!confirmed) return;

        setDeletingRecordId(record.id);

        const { error } = await supabase
            .from("gst_records")
            .delete()
            .eq("id", record.id);

        setDeletingRecordId(null);

        if (error) {
            alert("Unable to delete record: " + error.message);
            return;
        }

        // Reset form if the deleted record was being edited
        if (editingRecordId === record.id) {
            resetForm();
        }

        alert("GST Record deleted successfully!");

        await loadRecords();
    }

    return (
        <div className="gst-records-page">

            

            <main className="gst-records-content">

                <h2>GST Records Entry</h2>

                <p className="subtitle">
                    Enter and manage your GST transaction details
                </p>

                {/* GST Entry Form */}

                <div className="gst-form-card">

                    <h3>
                        {editingRecordId !== null
                            ? "Edit GST Record"
                            : "New GST Record"}
                    </h3>

                    <div className="gst-form-grid">

                        <div className="gst-input-group">
                            <label>Select Dealer *</label>

                            <select
                                value={selectedDealerId}
                                onChange={(e) =>
                                    setSelectedDealerId(e.target.value)
                                }
                            >
                                <option value="">Choose a dealer</option>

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

                        <div className="gst-input-group">
                            <label>GST Number</label>

                            <input
                                type="text"
                                value={selectedDealer?.gst_number || ""}
                                readOnly
                            />
                        </div>

                        <div className="gst-input-group">
                            <label>Place of Supply</label>

                            <input
                                type="text"
                                value={selectedDealer?.place_of_supply || ""}
                                readOnly
                            />
                        </div>

                        <div className="gst-input-group">
                            <label>Invoice Date *</label>

                            <input
                                type="date"
                                value={invoiceDate}
                                onChange={(e) =>
                                    setInvoiceDate(e.target.value)
                                }
                            />
                        </div>

                        <div className="gst-input-group">
                            <label>Invoice Number *</label>

                            <input
                                type="text"
                                value={invoiceNumber}
                                onChange={(e) =>
                                    setInvoiceNumber(e.target.value)
                                }
                                placeholder="Enter invoice number"
                            />
                        </div>

                        <div className="gst-input-group">
                            <label>Net Invoice Value (₹) *</label>

                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={netInvoiceValue}
                                onChange={(e) =>
                                    setNetInvoiceValue(e.target.value)
                                }
                                placeholder="Enter net invoice value"
                            />
                        </div>

                        <div className="gst-input-group">
                            <label>GST Percentage *</label>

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

                        <div className="gst-input-group">
                            <label>SGST Amount (₹)</label>

                            <input
                                type="text"
                                value={sgstAmount.toFixed(2)}
                                readOnly
                            />
                        </div>

                        <div className="gst-input-group">
                            <label>CGST Amount (₹)</label>

                            <input
                                type="text"
                                value={cgstAmount.toFixed(2)}
                                readOnly
                            />
                        </div>

                    </div>

                    <div className="gst-total-card">

                        <span>Total Gross Value</span>

                        <h2>₹{totalGrossValue.toFixed(2)}</h2>

                    </div>

                    <div className="gst-form-buttons">

                        <button
                            className="gst-save-button"
                            onClick={saveRecord}
                            disabled={loading}
                        >
                            {loading
                                ? "Saving..."
                                : editingRecordId !== null
                                    ? "Update Record"
                                    : "Save Record"}
                        </button>

                        <button
                            className="gst-reset-button"
                            onClick={resetForm}
                            disabled={loading}
                        >
                            {editingRecordId !== null
                                ? "Cancel Edit"
                                : "Reset Form"}
                        </button>

                    </div>

                </div>

                {/* Saved GST Records */}

                <div className="gst-records-list">

                    <div className="gst-records-list-header">

                        <h3>Saved GST Records</h3>

                        <button
                            onClick={loadRecords}
                            disabled={recordsLoading}
                        >
                            {recordsLoading
                                ? "Loading..."
                                : "Refresh Records"}
                        </button>

                    </div>

                    {recordsLoading ? (

                        <p>Loading GST records...</p>

                    ) : records.length === 0 ? (

                        <p>No GST records found.</p>

                    ) : (

                        <div className="gst-table-container">

                            <table className="gst-table">

                                <thead>
                                    <tr>
                                        <th>S.No.</th>
                                        <th>Dealer Name</th>
                                        <th>GST Number</th>
                                        <th>Invoice Date</th>
                                        <th>Invoice Number</th>
                                        <th>Net Value (₹)</th>
                                        <th>GST %</th>
                                        <th>CGST (₹)</th>
                                        <th>SGST (₹)</th>
                                        <th>Gross Value (₹)</th>
                                        <th>Place of Supply</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {records.map((record, index) => (

                                        <tr key={record.id}>

                                            <td>{index + 1}</td>

                                            <td>
                                                {record.dealers?.dealer_name || "N/A"}
                                            </td>

                                            <td>
                                                {record.dealers?.gst_number || "N/A"}
                                            </td>

                                            <td>
                                                {formatDate(record.invoice_date)}
                                            </td>

                                            <td>{record.invoice_number}</td>

                                            <td>
                                                ₹{Number(record.net_invoice_value).toFixed(2)}
                                            </td>

                                            <td>
                                                {Number(record.gst_percentage)}%
                                            </td>

                                            <td>
                                                ₹{Number(record.cgst_amount).toFixed(2)}
                                            </td>

                                            <td>
                                                ₹{Number(record.sgst_amount).toFixed(2)}
                                            </td>

                                            <td>
                                                <strong>
                                                    ₹{Number(record.total_gross_value).toFixed(2)}
                                                </strong>
                                            </td>

                                            <td>
                                                {record.dealers?.place_of_supply || "N/A"}
                                            </td>

                                            <td>
                                                <div className="gst-action-buttons">

                                                    <button
                                                        className="gst-edit-button"
                                                        onClick={() => editRecord(record)}
                                                        disabled={deletingRecordId !== null}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="gst-delete-button"
                                                        onClick={() => deleteRecord(record)}
                                                        disabled={deletingRecordId !== null}
                                                    >
                                                        {deletingRecordId === record.id
                                                            ? "Deleting..."
                                                            : "Delete"}
                                                    </button>

                                                </div>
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

export default GSTRecords;
