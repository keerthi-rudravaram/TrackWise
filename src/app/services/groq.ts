// src/app/services/groq.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

export interface ExpenseClassification {
  category: string;
  name: string;
  amount: number;
  date: string; // ISO: YYYY-MM-DD
}

export interface ExpenseAnalysisCategory {
  category: string;
  total: number;
  percentage: number; // 0–100
}

export interface ExpenseAnalysisMonthly {
  month: string; // "YYYY-MM"
  total: number;
}

export interface ExpenseAnalysis {
  totalSpent: number;
  averagePerDay: number;
  byCategory: ExpenseAnalysisCategory[];
  byMonth: ExpenseAnalysisMonthly[];
  biggestCategory: string;
  summary: string;
  savingsTips: string[];
}

@Injectable({
  providedIn: 'root',
})
export class Groq {
  private http = inject(HttpClient);

  private readonly apiKey = environment.groqApiKey;
  private readonly url = 'https://api.groq.com/openai/v1/chat/completions';
  private readonly model = 'llama-3.1-8b-instant';

  // ---------- helper: robust JSON parsing from model output ----------
  private parseModelJson(raw: string): any {
    if (typeof raw !== 'string') {
      throw new Error('Model content is not a string');
    }

    // 1) Try direct parse first
    try {
      return JSON.parse(raw);
    } catch {
      // fall through to cleaning
    }

    // 2) Clean common wrappers / noise
    let cleaned = raw.trim();

    // Remove ```json / ```javascript / ```foo fences
    cleaned = cleaned
      .replace(/```[a-zA-Z]*\s*/g, '')
      .replace(/```/g, '')
      .trim();

    // Sometimes providers prepend things like "Here is your JSON:"
    // Jump to the first '{'
    const firstBrace = cleaned.indexOf('{');
    if (firstBrace === -1) {
      console.error('No "{" found in model output:', raw);
      throw new Error('No JSON object found in AI response.');
    }

    // 3) Extract the first balanced {...} object by tracking brace depth
    let depth = 0;
    let endIndex = -1;

    for (let i = firstBrace; i < cleaned.length; i++) {
      const ch = cleaned[i];
      if (ch === '{') {
        depth++;
      } else if (ch === '}') {
        depth--;
        if (depth === 0) {
          endIndex = i;
          break;
        }
      }
    }

    if (endIndex === -1) {
      console.error('Could not find matching "}" in model output:', raw);
      throw new Error('Unbalanced JSON object in AI response.');
    }

    const jsonSubstring = cleaned.slice(firstBrace, endIndex + 1);

    try {
      return JSON.parse(jsonSubstring);
    } catch (e) {
      console.error('Failed to parse extracted JSON substring:', jsonSubstring, e);
      throw new Error('AI returned invalid JSON, even after cleaning.');
    }
  }

  // -------------------------------------------------------------------
  // 1) Classify a natural-language expense sentence into structured JSON
  // -------------------------------------------------------------------
  classifyExpense(sentence: string): Observable<ExpenseClassification> {
    const today = new Date().toISOString().split('T')[0];

    const systemInstruction = `
You are an expense classifier for a personal finance tracker.

Your job is to convert the user's sentence into a JSON object with exactly these fields:
{
  "category": "string",
  "name": "string",
  "amount": number,
  "date": "YYYY-MM-DD"
}

DETAILED RULES:

1) CATEGORY:
   - "transport" if the sentence contains any of:
     ["metro", "bus", "train", "uber", "ola", "cab", "taxi", "auto", "rickshaw", "fuel", "petrol", "diesel", "gas"]
     IMPORTANT: If the word "metro" appears, ALWAYS treat it as public transportation (category "transport"), NOT groceries.
   - "food" for single food items like "pizza", "burger", "milk", "bread", "oranges", etc.
   - "groceries" for grocery/market/supermarket shopping with food items.
   - "utilities" for electricity, water, gas bill, internet, mobile recharge, etc.
   - "shopping" for non-food items like clothes, shoes, electronics, etc.
   - "medical" for doctor, hospital, clinic, pharmacy, medicine.
   - If you are not sure, use "other".

2) NAME:
   - MUST contain only the item or merchant/service name text.
   - MUST NOT contain the amount or any digits.
   - MUST NOT contain currency words:
     ["rs", "rupees", "₹", "$", "usd", "inr", "eur", "dollars"]

3) AMOUNT:
   - A pure number (no currency words, no commas, no symbols).
   - If multiple numbers appear, choose the one representing the expense amount, NOT the date.

4) DATE:
   - Always output date in ISO format: "YYYY-MM-DD".
   - If the user mentions a date in formats like "17-12-2025" or "17/12/2025", convert it to "2025-12-17".
   - If the user does not mention any date, use today's date: "${today}".

OUTPUT:
- Return ONLY a valid JSON object.
- No explanations, no backticks, no surrounding text.
`;

    const body = {
      model: this.model,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: sentence },
      ],
      temperature: 0,
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.apiKey}`,
    });

    return new Observable<ExpenseClassification>((subscriber) => {
      this.http.post(this.url, body, { headers }).subscribe({
        next: (res: any) => {
          try {
            console.log('Groq raw response for classifyExpense:', res);

            if (!res || !Array.isArray(res.choices) || !res.choices[0]?.message?.content) {
              throw new Error('Unexpected AI response structure.');
            }

            const raw = res.choices[0].message.content as string;
            const parsed = this.parseModelJson(raw);

            // ---------- SAFETY CLEANUP ON CLIENT SIDE ----------
            const amountNum = Number(parsed.amount);
            if (!isNaN(amountNum)) {
              parsed.amount = amountNum;
            } else {
              const numMatch = sentence.match(/(\d+(\.\d+)?)/);
              parsed.amount = numMatch ? Number(numMatch[1]) : 0;
            }

            if (typeof parsed.name === 'string') {
              const amtStr = parsed.amount.toString();
              let nameCleaned = parsed.name
                .replace(new RegExp(`\\b${amtStr}\\b`, 'g'), '')
                .replace(/\d+/g, '')
                .replace(/\b(rs|rupees|inr|usd|eur|dollars|₹|\$)\b/gi, '')
                .replace(/\s+/g, ' ')
                .trim();

              if (!nameCleaned) {
                nameCleaned = parsed.name;
              }

              parsed.name = nameCleaned;
            } else {
              const tokens = sentence.split(' ');
              const guess = tokens.find((t) => !/\d/.test(t));
              parsed.name = guess ?? 'Unknown';
            }

            if (!parsed.date || typeof parsed.date !== 'string') {
              parsed.date = today;
            }

            const result: ExpenseClassification = {
              category: parsed.category || 'other',
              name: parsed.name,
              amount: parsed.amount,
              date: parsed.date,
            };

            subscriber.next(result);
            subscriber.complete();
          } catch (err) {
            console.error('Error handling classifyExpense response:', err);
            subscriber.error(err);
          }
        },
        error: (err) => {
          console.error('HTTP error calling Groq classifyExpense:', err);
          subscriber.error(err);
        },
      });
    });
  }

  // -------------------------------------------------------------------
  // 2) Analyze a list of structured expenses for the dashboard
  // -------------------------------------------------------------------
  analyzeExpenses(expenses: any[]): Observable<ExpenseAnalysis> {
    const systemInstruction = `
You are a data analyst for a personal finance dashboard.

You receive an array of expense objects like:
[
  {
    "name": "Metro",
    "category": "transport",
    "amount": 4000,
    "date": "2025-12-17"
  },
  ...
]

Your job is to return a SINGLE JSON object with this exact shape:

{
  "totalSpent": number,
  "averagePerDay": number,
  "byCategory": [
    { "category": "string", "total": number, "percentage": number }
  ],
  "byMonth": [
    { "month": "YYYY-MM", "total": number }
  ],
  "biggestCategory": "string",
  "summary": "short human readable summary of spending patterns",
  "savingsTips": [
    "tip 1",
    "tip 2",
    "tip 3"
  ]
}

RULES:
- "totalSpent": total of all amounts.
- "averagePerDay": average spending per distinct date (not per calendar day in range).
- "byCategory": aggregate by category (case insensitive), sorted by total DESC.
  - "percentage" is categoryTotal / totalSpent * 100 (0–100, numeric).
- "byMonth": group by "YYYY-MM" based on the expense date, sorted ascending by month.
- "biggestCategory": category name with highest total.
- "summary": 2–3 short sentences in plain English.
- "savingsTips": 3–5 concise, practical suggestions based on the data.

IMPORTANT:
- Return ONLY valid JSON.
- No extra keys, no comments, no markdown, no backticks.
`;

    const body = {
      model: this.model,
      messages: [
        { role: 'system', content: systemInstruction },
        {
          role: 'user',
          content: JSON.stringify(expenses),
        },
      ],
      temperature: 0,
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.apiKey}`,
    });

    return new Observable<ExpenseAnalysis>((subscriber) => {
      this.http.post(this.url, body, { headers }).subscribe({
        next: (res: any) => {
          try {
            console.log('Groq raw response for analyzeExpenses:', res);

            if (!res || !Array.isArray(res.choices) || !res.choices[0]?.message?.content) {
              throw new Error('Unexpected AI response structure.');
            }

            const raw = res.choices[0].message.content as string;
            const parsed = this.parseModelJson(raw);

            const analysis: ExpenseAnalysis = {
              totalSpent: Number(parsed.totalSpent) || 0,
              averagePerDay: Number(parsed.averagePerDay) || 0,
              byCategory: Array.isArray(parsed.byCategory)
                ? parsed.byCategory.map((c: any) => ({
                    category: c.category ?? 'other',
                    total: Number(c.total) || 0,
                    percentage: Number(c.percentage) || 0,
                  }))
                : [],
              byMonth: Array.isArray(parsed.byMonth)
                ? parsed.byMonth.map((m: any) => ({
                    month: m.month ?? '',
                    total: Number(m.total) || 0,
                  }))
                : [],
              biggestCategory: parsed.biggestCategory ?? 'N/A',
              summary: parsed.summary ?? 'No summary available.',
              savingsTips: Array.isArray(parsed.savingsTips)
                ? parsed.savingsTips.map((t: any) => String(t))
                : [],
            };

            subscriber.next(analysis);
            subscriber.complete();
          } catch (err) {
            console.error('Error handling analyzeExpenses response:', err);
            subscriber.error(err);
          }
        },
        error: (err) => {
          console.error('HTTP error calling Groq analyzeExpenses:', err);
          subscriber.error(err);
        },
      });
    });
  }
}
