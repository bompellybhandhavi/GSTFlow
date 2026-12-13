
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function Reports() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [businessName, setBusinessName] = useState("GSTFlow");

    const gstRates = [0, 5, 12, 18];

    
    async function loadRecords() {
        setLoading(true);

        // Get logged-in user
        const { data: { user }, error: authError } =
            await supabase.auth.getUser();

        if (authError || !user) {
            alert("Unable to identify the logged-in user.");
            setLoading(false);
            return;
        }

        // Fetch registered business name
        const { data: businessData, error: businessError } =
            await supabase
                .from("businesses")
                .select("business_name")
                .eq("owner_id", user.id)
                .maybeSingle();

        if (businessError) {
            alert("Unable to load business name: " + businessError.message);
            setLoading(false);
            return;
        }

        if (businessData?.business_name) {
            setBusinessName(businessData.business_name);
        }

        // Fetch GST records
        const { data, error } = await supabase
            .from("gst_records")
            .select(`
                id,
                invoice_date,
                invoice_number,
                net_invoice_value,
                gst_percentage,
                cgst_amount,
                sgst_amount,
                total_gross_value,
                dealers (
                    dealer_name,
                    gst_number,
                    place_of_supply
                )
            `)
            .order("invoice_date", { ascending: false });

        if (error) {
            alert("Unable to load GST records: " + error.message);
            setRecords([]);
        } else {
            setRecords(data || []);
        }

        setLoading(false);
    }


    useEffect(() => {
        loadRecords();
    }, []);

    const money = (value) =>
        Number(value || 0).toFixed(2);

    const formatDate = (date) => {
        if (!date) return "";
        const [year, month, day] = date.split("-");
        return `${day}-${month}-${year}`;
    };

    // Get records belonging to a particular GST percentage
    function getCategoryRecords(rate) {
        return records.filter(
            (record) => Number(record.gst_percentage) === rate
        );
    }

    // Calculate totals for each GST category
    function getCategoryTotals(categoryRecords) {
        return categoryRecords.reduce(
            (sum, record) => ({
                net: sum.net + Number(record.net_invoice_value || 0),
                cgst: sum.cgst + Number(record.cgst_amount || 0),
                sgst: sum.sgst + Number(record.sgst_amount || 0),
                gross: sum.gross + Number(record.total_gross_value || 0)
            }),
            { net: 0, cgst: 0, sgst: 0, gross: 0 }
        );
    }

    // Download PDF for one GST category
    function downloadCategoryPDF(rate) {
        const categoryRecords = getCategoryRecords(rate);

        if (categoryRecords.length === 0) {
            alert(`No ${rate}% GST records available.`);
            return;
        }

        const totals = getCategoryTotals(categoryRecords);

        const doc = new jsPDF("landscape");

        doc.setFontSize(18);
        doc.text(businessName, 14, 15, {
            maxWidth: 270
        });

        doc.setFontSize(14);
        doc.text(`${rate}% GST Records Report`, 14, 24);

        doc.setFontSize(10);

        doc.text(
            `Total Records: ${categoryRecords.length}`,
            14,
            34
        );

        doc.text(
            `Net Value: Rs. ${money(totals.net)}`,
            14,
            42
        );

        doc.text(
            `Total CGST: Rs. ${money(totals.cgst)}`,
            100,
            42
        );

        doc.text(
            `Total SGST: Rs. ${money(totals.sgst)}`,
            190,
            42
        );

        doc.text(
            `Gross Value: Rs. ${money(totals.gross)}`,
            14,
            50
        );

        autoTable(doc, {
            startY: 58,

            head: [[
                "S.No.",
                "Dealer Name",
                "GST Number",
                "Invoice Date",
                "Invoice No.",
                "Net Value",
                "GST %",
                "CGST",
                "SGST",
                "Gross Value",
                "Place of Supply"
            ]],

            body: categoryRecords.map((record, index) => [
                index + 1,
                record.dealers?.dealer_name || "N/A",
                record.dealers?.gst_number || "N/A",
                formatDate(record.invoice_date),
                record.invoice_number,
                money(record.net_invoice_value),
                `${rate}%`,
                money(record.cgst_amount),
                money(record.sgst_amount),
                money(record.total_gross_value),
                record.dealers?.place_of_supply || "N/A"
            ]),

            styles: {
                fontSize: 7,
                cellPadding: 2
            },

            headStyles: {
                fillColor: [40, 65, 100]
            },

            margin: {
                left: 10,
                right: 10
            }
        });

        doc.save(`GST_Report_${rate}_Percent.pdf`);
    }

    return (
        <div className="reports-page">

            <main className="reports-content">

                <div className="reports-heading">
                    <div>
                        <h2>GST Reports</h2>
                        <p className="subtitle">
                            View and download GST reports categorized
                            by tax percentage.
                        </p>
                    </div>

                    <button
                        className="gst-reset-button"
                        onClick={loadRecords}
                        disabled={loading}
                    >
                        {loading ? "Loading..." : "↻ Refresh Reports"}
                    </button>
                </div>

                <div className="reports-overview">
                    <div className="reports-overview-icon">
                        📊
                    </div>

                    <div>
                        <p>Total Saved GST Invoices</p>
                        <h2>
                            {loading ? "..." : records.length}
                        </h2>
                        <span>
                            All GST categories combined
                        </span>
                    </div>
                </div>

                <div className="gst-category-grid">

                    {gstRates.map((rate) => {
                        const categoryRecords =
                            getCategoryRecords(rate);

                        const totals =
                            getCategoryTotals(categoryRecords);

                        return (
                            <div
                                className="gst-category-card"
                                key={rate}
                            >

                                <div className="category-card-header">
                                    <div>
                                        <span className="category-label">
                                            GST CATEGORY
                                        </span>

                                        <h3>{rate}% GST</h3>
                                    </div>

                                    <div className="category-percentage">
                                        {rate}%
                                    </div>
                                </div>

                                {loading ? (
                                    <p className="category-loading">
                                        Loading records...
                                    </p>
                                ) : (
                                    <>
                                        <div className="category-count">
                                            <strong>
                                                {categoryRecords.length}
                                            </strong>
                                            <span>Invoices saved</span>
                                        </div>

                                        <div className="category-details">

                                            <div>
                                                <span>Net Value</span>
                                                <strong>
                                                    Rs. {money(totals.net)}
                                                </strong>
                                            </div>

                                            <div>
                                                <span>CGST</span>
                                                <strong>
                                                    Rs. {money(totals.cgst)}
                                                </strong>
                                            </div>

                                            <div>
                                                <span>SGST</span>
                                                <strong>
                                                    Rs. {money(totals.sgst)}
                                                </strong>
                                            </div>

                                            <div className="category-gross">
                                                <span>Gross Value</span>
                                                <strong>
                                                    Rs. {money(totals.gross)}
                                                </strong>
                                            </div>

                                        </div>

                                        <button
                                            className="category-download-button"
                                            onClick={() =>
                                                downloadCategoryPDF(rate)
                                            }
                                            disabled={
                                                categoryRecords.length === 0
                                            }
                                        >
                                            ↓ Download {rate}% PDF
                                        </button>
                                    </>
                                )}

                            </div>
                        );
                    })}

                </div>

                <div className="reports-note">
                    <span>ℹ</span>
                    <p>
                        Each PDF contains only invoices belonging to
                        its selected GST percentage. New saved invoices
                        will automatically appear in the corresponding
                        category after refreshing the reports.
                    </p>
                </div>

            </main>

        </div>
    );
}

export default Reports;
