import { NextResponse } from "next/server";
import { generateInvoiceEmail } from "@/services/invoiceService";
import { sendInvoiceEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const { weekRange, totalHours } = await req.json();
    const invoiceText = generateInvoiceEmail({ weekRange, totalHours });

    await sendInvoiceEmail(invoiceText);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error sending invoice:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}