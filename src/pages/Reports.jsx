
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function Reports() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    async function loadRecords() {
        setLoading(true);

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

    const totals = records.reduce(
        (sum, record) => ({
            net: sum.net + Number(record.net_invoice_value || 0),
            cgst: sum.cgst + Number(record.cgst_amount || 0),
            sgst: sum.sgst + Number(record.sgst_amount || 0),
            gross: sum.gross + Number(record.total_gross_value || 0)
        }),
        { net: 0, cgst: 0, sgst: 0, gross: 0 }
    );

    const money = (value) =>
        Number(value).toFixed(2);

    const formatDate = (date) => {
        if (!date) return "";
        const [year, month, day] = date.split("-");
        return `${day}-${month}-${year}`;
    };

    function downloadPDF() {
        if (records.length === 0) {
            alert("No GST records available to download.");
            return;
        }

        const doc = new jsPDF("landscape");

        doc.setFontSize(18);
        doc.text("GST MANAGEMENT SYSTEM", 14, 15);

        doc.setFontSize(14);
        doc.text("GST Records Report", 14, 24);

        doc.setFontSize(10);
        doc.text(
            `Total Records: ${records.length}`,
            14,
            33
        );

        doc.text(
            `Net Value: Rs. ${money(totals.net)}`,
            14,
            40
        );

        doc.text(
            `Total CGST: Rs. ${money(totals.cgst)}`,
            110,
            40
        );

        doc.text(
            `Total SGST: Rs. ${money(totals.sgst)}`,
            205,
            40
        );

        doc.text(
            `Gross Value: Rs. ${money(totals.gross)}`,
            14,
            47
        );

        autoTable(doc, {
            startY: 55,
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

            body: records.map((record, index) => [
                index + 1,
                record.dealers?.dealer_name || "N/A",
                record.dealers?.gst_number || "N/A",
                formatDate(record.invoice_date),
                record.invoice_number,
                money(record.net_invoice_value),
                `${record.gst_percentage}%`,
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

        doc.save("GST_Records_Report.pdf");
    }

    return (
        <div className="gst-records-page">

            

            <main className="gst-records-content">

                <h2>Reports</h2>

                <p className="subtitle">
                    View and download your GST reports
                </p>

                <div className="gst-form-card">

                    <h3>GST Summary</h3>

                    {loading ? (
                        <p>Loading GST summary...</p>
                    ) : (
                        <>
                            <p>Total GST Records: {records.length}</p>
                            <p>Net Invoice Value: Rs. {money(totals.net)}</p>
                            <p>Total CGST: Rs. {money(totals.cgst)}</p>
                            <p>Total SGST: Rs. {money(totals.sgst)}</p>
                            <p>
                                Total GST: Rs. {money(totals.cgst + totals.sgst)}
                            </p>
                            <p>
                                Gross Invoice Value: Rs. {money(totals.gross)}
                            </p>
                        </>
                    )}

                </div>

                <div className="gst-form-card">

                    <h3>Saved GST Records Report</h3>

                    <p>
                        Download all your saved GST invoices
                        as a PDF document.
                    </p>

                    <button
                        className="gst-save-button"
                        onClick={downloadPDF}
                        disabled={loading || records.length === 0}
                    >
                        Download PDF
                    </button>

                    <button
                        className="gst-reset-button"
                        onClick={loadRecords}
                        disabled={loading}
                    >
                        {loading ? "Loading..." : "Refresh Records"}
                    </button>

                </div>

            </main>

        </div>
    );
}

export default Reports;
