import { format } from "date-fns";

export function generateInvoiceEmail({ weekRange, totalHours }: any) {
  const rate = parseFloat(process.env.HOURLY_RATE!);
  const usd = totalHours * rate;
  const php = usd * parseFloat(process.env.USD_TO_PHP!);

  return `
Name: ${process.env.YOUR_NAME}
Email: ${process.env.YOUR_EMAIL}
Wise account: ${process.env.WISE_ACCOUNT}
Date range: ${weekRange}
Total hours worked: ${totalHours} hours
Rate: $${rate}
Total Amount requested: $${usd.toFixed(2)} (₱${php.toFixed(2)})

Weekly Report: <app-link-to-week-summary>
Time Sheet: <app-link-to-table-view>
`;
}