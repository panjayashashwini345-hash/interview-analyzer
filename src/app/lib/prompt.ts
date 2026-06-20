// src/lib/prompt.ts

export function buildAnalysisPrompt(transcript: string, researchQuestion?: string, productArea?: string) {
  const contextString = `
    ${productArea ? `Product Area Specified: ${productArea}` : ''}
    ${researchQuestion ? `Target Research Question: ${researchQuestion}` : ''}
  `.trim();

  return `
You are an expert UX Researcher and Product Manager. Analyze the following user interview transcript and extract key, actionable insights.

${contextString ? `### Context for the Analysis:\n${contextString}\n` : ''}

### Operational Instructions:
1. **Strict Data Output**: You must return ONLY a raw JSON object string matching the requested schema. Do not include markdown framing, no \`\`\`json blocks, no introductory text, and no closing remarks.
2. **Absolute Grounding**: Rely strictly on explicit facts explicitly mentioned in the text. Do not make up quotes, do not assume customer pain points that aren't mentioned, and do not extrapolate.
3. **Data Caps**: Extract a maximum of 5 pain points, 6 key quotes, 4 jobs-to-be-done statements, 5 emotional signals, and 5 follow-up questions.

### Target Schema Structure:
{
  "painPoints": [
    {
      "id": "pp_1",
      "summary": "1 concise sentence explaining the core pain point",
      "evidence": "Direct verbatim quote from the text supporting this finding",
      "severity": "high",
      "confidence": "high"
    }
  ],
  "keyQuotes": [
    {
      "id": "q_1",
      "quote": "The exact user transcript snippet",
      "theme": "2-3 word keyword theme label"
    }
  ],
  "jobsToBeDone": [
    {
      "id": "jtbd_1",
      "statement": "When I [situation], I want to [motivation], so I can [expected outcome]"
    }
  ],
  "emotionalSignals": [
    {
      "id": "em_1",
      "emotion": "e.g., frustration, confusion, delight",
      "context": "What specific topic or obstacle triggered this reaction",
      "valence": "negative"
    }
  ],
  "followUpQuestions": [
    "Suggested discovery question 1",
    "Suggested discovery question 2"
  ]
}

### User Interview Transcript to Process:
${transcript}
`;
}