import OpenAI from "openai";
import { format } from "date-fns";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export async function generateWeeklySummary(week: any, logs: any[]) {
  const formatted = logs
    .map(
      (log: any) =>
        `${format(new Date(log.date), "MMM d (EEE)")}\n${log.commitMessage}\n${log.notes ?? ""}`
    )
    .join("\n\n");

  const prompt = `
Generate a concise weekly development summary in markdown like this:
Weekly Development Summary (${format(
    new Date(week.startDate),
    "MMM d"
  )} – ${format(new Date(week.endDate), "MMM d, yyyy")})
${formatted}
`;

  const response = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [{ role: "user", content: prompt }],
  });

  return response.choices[0].message?.content ?? "";
}