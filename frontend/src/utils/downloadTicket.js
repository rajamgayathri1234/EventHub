import { jsPDF } from "jspdf";

export function downloadTicket(booking) {

    // VALIDATE BOOKING

    if (booking.status !== "CONFIRMED") {
        alert("Only confirmed tickets can be downloaded.");
        return;
    }

    if (!booking.ticket_code) {
        alert("Ticket code is unavailable for this older booking.");
        return;
    }

    const doc = new jsPDF();

    const participant =
        localStorage.getItem("name") || "Participant";

    const eventTitle =
        booking.title || booking.event_title || "Event";

    const amount = Number(
        booking.total_amount ?? 0
    ).toFixed(2);

    const paymentStatus =
        booking.payment_status === "DEMO"
            ? "Demo Booking"
            : "Not Required";


    // HEADER BACKGROUND

    doc.setFillColor(124, 58, 237);
    doc.rect(0, 0, 210, 45, "F");


    // EVENTHUB BRANDING

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(30);

    doc.text("EventHub", 15, 18);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);

    doc.text(
        "AI-Powered Event Management System",
        15,
        28
    );

    doc.setFontSize(10);
    doc.text("DEMO EVENT TICKET", 15, 37);


    // EVENT TITLE

    doc.setTextColor(30, 41, 59);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);

    const titleLines = doc.splitTextToSize(
        eventTitle,
        180
    );

    doc.text(titleLines, 15, 60);

    let y = 60 + titleLines.length * 9;


    // BOOKING STATUS

    doc.setFillColor(220, 252, 231);
    doc.roundedRect(15, y, 180, 12, 3, 3, "F");

    doc.setTextColor(22, 101, 52);
    doc.setFontSize(12);

    doc.text("BOOKING CONFIRMED", 105, y + 8, {
        align: "center"
    });

    y += 25;


    // TICKET INFORMATION

    function addDetail(label, value) {

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 116, 139);

        doc.text(label, 15, y);

        doc.setFontSize(13);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(30, 41, 59);

        const lines = doc.splitTextToSize(
            String(value ?? "Not available"),
            180
        );

        doc.text(lines, 15, y + 7);

        y += 12 + lines.length * 6;
    }

    addDetail("Participant Name", participant);

    addDetail(
        "Booking ID",
        booking.booking_id ?? booking.id
    );

    addDetail("Event Date", booking.event_date);

    addDetail("Event Time", booking.event_time);

    addDetail("Location", booking.location);

    addDetail(
        "Number of Tickets",
        booking.quantity ?? 1
    );

    addDetail("Total Amount", `INR ${amount}`);

    addDetail("Payment Status", paymentStatus);


    // CHECK AVAILABLE PAGE SPACE

    if (y + 65 > 285) {
        doc.addPage();
        y = 20;
    }


    // UNIQUE TICKET CODE

    doc.setFillColor(245, 243, 255);
    doc.setDrawColor(124, 58, 237);

    doc.roundedRect(15, y, 180, 30, 4, 4, "FD");

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);

    doc.text("UNIQUE TICKET CODE", 105, y + 9, {
        align: "center"
    });

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(124, 58, 237);

    doc.text(booking.ticket_code, 105, y + 20, {
        align: "center"
    });


    // DEMO PAYMENT MESSAGE

    y += 40;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);

    doc.text(
        "This ticket is generated for demonstration purposes.",
        105,
        y,
        { align: "center" }
    );

    doc.text(
        "No real payment has been collected.",
        105,
        y + 6,
        { align: "center" }
    );


    // FOOTER

    doc.setFillColor(33, 20, 62);
    doc.rect(0, 280, 210, 17, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);

    doc.text(
        "Thank you for choosing EventHub!",
        105,
        290,
        { align: "center" }
    );


    // DOWNLOAD PDF

    doc.save(`EventHub-${booking.ticket_code}.pdf`);
}