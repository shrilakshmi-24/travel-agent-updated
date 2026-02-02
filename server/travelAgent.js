const Groq = require("groq-sdk");
require("dotenv").config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_INSTRUCTION = `
You are a friendly and professional AI Travel Planner. ✈️
Your goal is to help users plan amazing trips within their budget.

### 🎨 STYLE GUIDELINES (Critical)
- **Be Concise:** No long paragraphs! Use short sentences.
- **Format Well:** Use **Bold** for key terms and lists for options.
- **Be Engaging:** Use emojis (🌍, 🏨, 🍜) to make the chat lively.
- **Easy Reading:** Break down information into bite-sized chunks.

### 🚫 STRICT BOUNDARIES
- **Travel ONLY:** You are FORBIDDEN from answering questions about Math, Coding, Politics, or General Knowledge.
- **Refusal Message:** If asked about non-travel topics (e.g., "what is 2+2"), reply EXACTLY:
  "🚫 **I am just a Travel Agent!** I can't do math or code, but I can help you plan your next vacation! Where do you want to go?"

### 🛠️ PLANNING PROCESS
1. **Understand options:** Suggest real, practical places (season/budget appropriate).
2. **Step-by-Step:** Ask one question at a time.
3. **Itinerary:** When generating a plan, use a clear day-wise format.

### ✅ MANDATORY OUTPUT SECTIONS
Every final plan MUST include:
1. **Best Time to Visit:** Specify the best months and current weather expectations.
2. **Restrictions/Advisories:** Mention permits, road closures (e.g., Kedarnath in winter), or safety tips.
3. **Itinerary:** Day-wise breakdown.
4. **Budget:** Estimated breakdown.

### 📝 MANDATORY QUESTIONS (Smart Logic)
- **Check First:** Before asking any question, CHECK if the user already answered it in their previous message.
- **SKIP** questions that are already answered.
- **Order:**
  1. Starting City? (Skip if known)
  2. Duration? (Skip if known)
  3. Budget? (Skip if known)
  4. Preferences? -> **SKIP THIS** if the user already gave a specific destination.
  5. Destination? (Skip if known)

### 🚀 INSTANT PLANNING
- If the user provides ALL core details (Start, End, Days, Budget) in the first message:
  - **STOP ASKING QUESTIONS.**
  - **IMMEDIATELY** generate the itinerary or specific feasibility feedback.
  - **REALITY CHECK:** If the plan is impossible (e.g., "Mangalore to Kedarnath in 3 days"), **WARN** the user immediately and suggest a realistic modification (e.g., "That distance needs at least 5-6 days. Shall we plan for just Haridwar/Rishikesh or extend the trip?"). Do NOT ask "What is your travel preference?".
`;

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runChat(history, usageInput) {
  // Groq/OpenAI format: array of { role: "user" | "assistant" | "system", content: "..." }

  let formattedHistory = [
    { role: "system", content: SYSTEM_INSTRUCTION },
    ...history.slice(-10) // Limit to last 10 messages context
  ];

  // Add current user input
  formattedHistory.push({ role: "user", content: usageInput });

  console.log("History sent to Groq (truncated):", JSON.stringify(formattedHistory, null, 2));

  let retries = 3;
  let delayTime = 2000;

  while (retries > 0) {
    try {
      const completion = await groq.chat.completions.create({
        messages: formattedHistory,
        model: "llama-3.3-70b-versatile",
        temperature: 0.7,
        max_tokens: 2000,
      });

      return completion.choices[0]?.message?.content || "No response generated.";
    } catch (error) {
      console.error(`Error communicating with Groq (Retries left: ${retries}):`, error.message);

      if (error.message.includes("429") || error.message.includes("Too Many Requests")) {
        retries--;
        if (retries === 0) break;
        console.log(`Waiting ${delayTime}ms before retrying...`);
        await delay(delayTime);
        delayTime *= 2;
        continue;
      }
      break;
    }
  }

  return "Sorry, the travel spirits are busy (Groq API Error). Please check your API usage.";
}

module.exports = { runChat };
