import { createOpenAI } from "@ai-sdk/openai";
import { streamText, tool } from "ai";
import { z } from "zod";
import { exec } from "child_process";
import { promisify } from "util";

const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

export async function POST(req: Request) {
  try {
    console.log("=== API ROUTE CALLED ===");
    
    const { messages } = await req.json();
    console.log("📥 Received messages:", JSON.stringify(messages, null, 2));
    
    console.log("🔑 API Key exists:", !!process.env.OPENROUTER_API_KEY);
    console.log("🔑 API Key length:", process.env.OPENROUTER_API_KEY?.length);
    console.log("🔑 API Key starts with:", process.env.OPENROUTER_API_KEY?.substring(0, 15));

    console.log("🤖 Creating AI stream...");
    const result = streamText({
      model: openrouter("deepseek/deepseek-chat-v3.1"),
      messages,
      system: `You are an expert React developer. When asked to create/build something, respond with COMPLETE working React code.

CRITICAL FORMAT:
Wrap ALL code in triple backticks with jsx:
\`\`\`jsx
// your code here
\`\`\`

CODE REQUIREMENTS:
- Start with: import React, { useState, useEffect } from 'react';
- Export: export default function App() { ... }
- Use inline styles only
- Plain JavaScript (no TypeScript)
- Include loading/error states
- Complete code - NO placeholders

EXAMPLE:
\`\`\`jsx
import React, { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);
  
  return (
    <div style={{padding: 20}}>
      <h1>Count: {count}</h1>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  );
}
\`\`\`

For simple greetings, just respond normally without code.`,
    });

    console.log("🚀 Attempting to create stream response...");
    const response = result.toDataStreamResponse();
    console.log("✅ Stream response created successfully");
    
    return response;
    
  } catch (error) {
    console.error("💥 ERROR in API route:", error);
    console.error("Error stack:", error.stack);
    console.error("Error message:", error.message);
    
    return new Response(JSON.stringify({ 
      error: error.message,
      stack: error.stack,
      details: String(error)
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
