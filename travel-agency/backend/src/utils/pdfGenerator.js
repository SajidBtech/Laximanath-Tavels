import PDFDocument from "pdfkit";

export const generateTicketPDF = (booking, res) => {
  // Create a document
  const doc = new PDFDocument({ margin: 50 });

  // Stream it directly to the response (download)
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=Laxminath-Ticket-${booking.id}.pdf`);
  doc.pipe(res);

  // --- DRAW THE TICKET ---
  
  // 1. Header Background
  doc.rect(0, 0, 612, 100).fill("#1E3A8A"); // Deep blue color
  
  // 2. Header Text
  doc.fillColor("#FFFFFF").fontSize(28).font("Helvetica-Bold").text("Laxminath Tours & Travels", 50, 40);
  doc.fontSize(12).font("Helvetica").text("E-Ticket / Booking Voucher", 50, 75);

  // Reset text color
  doc.fillColor("#333333");

  // 3. Booking Reference Box
  doc.rect(400, 120, 162, 60).fillAndStroke("#F3F4F6", "#E5E7EB");
  doc.fillColor("#1E3A8A").fontSize(10).font("Helvetica-Bold").text("BOOKING ID", 410, 130);
  doc.fillColor("#333333").fontSize(20).text(`#${booking.id}`, 410, 145);

  // 4. Passenger Details
  doc.fontSize(16).font("Helvetica-Bold").text("Passenger Details", 50, 140);
  doc.moveTo(50, 160).lineTo(350, 160).stroke("#E5E7EB"); // Horizontal line
  
  doc.fontSize(12).font("Helvetica-Bold").text("Name:", 50, 175);
  doc.font("Helvetica").text(booking.full_name, 120, 175);
  
  doc.font("Helvetica-Bold").text("Email:", 50, 195);
  doc.font("Helvetica").text(booking.email, 120, 195);

  // 5. Package Details
  doc.fontSize(16).font("Helvetica-Bold").text("Package Details", 50, 240);
  doc.moveTo(50, 260).lineTo(562, 260).stroke("#E5E7EB");

  doc.fontSize(12).font("Helvetica-Bold").text("Package:", 50, 275);
  doc.font("Helvetica").text(booking.package_title, 120, 275);

  doc.font("Helvetica-Bold").text("Destination:", 50, 295);
  doc.font("Helvetica").text(booking.destination, 120, 295);

  doc.font("Helvetica-Bold").text("Travel Date:", 50, 315);
  doc.font("Helvetica").text(new Date(booking.travel_date).toLocaleDateString(), 120, 315);

  doc.font("Helvetica-Bold").text("Guests:", 50, 335);
  doc.font("Helvetica").text(`${booking.guests} Persons`, 120, 335);

  // 6. Payment Summary Box
  doc.rect(50, 380, 512, 80).fillAndStroke("#F0FDF4", "#BBF7D0"); // Light green
  
  doc.fillColor("#166534").fontSize(14).font("Helvetica-Bold").text("Payment Summary", 70, 395);
  doc.fontSize(12).font("Helvetica").text("Total Amount Paid:", 70, 420);
  doc.fontSize(20).font("Helvetica-Bold").text(`$${booking.total_price}`, 400, 415);

  // 7. Footer
  doc.fillColor("#6B7280").fontSize(10).font("Helvetica").text(
    "Thank you for booking with Laxminath Tours & Travels. Please present this ticket upon arrival.",
    50,
    500,
    { align: "center", width: 512 }
  );
  
  doc.text("For support, contact us on WhatsApp or visit our website.", 50, 520, { align: "center", width: 512 });

  // Finalize PDF
  doc.end();
};