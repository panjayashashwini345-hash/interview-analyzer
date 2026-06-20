// src/app/api/analyze/route.ts
import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { buildAnalysisPrompt } from '@/app/lib/prompt';

// Initialize the Google Gen AI Client using your server-side environment key
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
});

export async function POST(request: Request) {
  try {
    // 1. Safety verification
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { success: false, error: "Server Configuration Error: Missing GEMINI_API_KEY." },
        { status: 500 }
      );
    }

    // 2. Parse payload data
    const body = await request.json();
    const { transcript, researchQuestion, productArea } = body;

    // 3. Validation limits checks
    if (!transcript || transcript.trim().length < 100) {
      return NextResponse.json(
        { success: false, error: "Validation Error: Transcript content must be at least 100 characters long." },
        { status: 400 }
      );
    }

    if (transcript.length > 50000) {
      return NextResponse.json(
        { success: false, error: "Validation Error: Transcript content exceeds maximum safe length limits." },
        { status: 400 }
      );
    }

    // 4. Construct structural instructions prompt
    const finalPrompt = buildAnalysisPrompt(transcript, researchQuestion, productArea);

    // 5. Query Gemini via Free Developer Tier
    const apiResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: finalPrompt,
    });

    const responseText = apiResponse.text ? apiResponse.text.trim() : '';

    if (!responseText) {
      return NextResponse.json(
        { success: false, error: "Core Model Error: Received an empty payload inference from the generative engine." },
        { status: 500 }
      );
    }

    // 6. Clean and parse raw json payload strings safely
    // Sometimes models include markdown formatting wrappers despite system prompts
    let cleanJsonString = responseText;
    if (cleanJsonString.startsWith('```')) {
      cleanJsonString = cleanJsonString.replace(/^```json\s*/i, '').replace(/```\s*$/, '');
    }
    cleanJsonString = cleanJsonString.trim();

    try {
      const parsedData = JSON.parse(cleanJsonString);
      return NextResponse.json({ success: true, data: parsedData });
    } catch (parseError) {
      console.error("Strict Schema Parse Failure. Raw context stream was:", responseText);
      return NextResponse.json(
        { success: false, error: "Data Parsing Error: Model response did not follow strict structural JSON parameters." },
        { status: 500 }
      );
    }

  } catch (globalError: any) {
    console.error("Global API processing route crash:", globalError);
    return NextResponse.json(
      { success: false, error: globalError.message || "Internal App Router Route Server Error." },
      { status: 500 }
    );
  }
}