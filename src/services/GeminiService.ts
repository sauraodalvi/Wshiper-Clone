import { CONFIG } from '../config';

// Provider Config: Priority: Gemini 2.0-flash (1500/day) > Gemini 2.5-flash (20/day) > Groq (14400/day)

const GEMINI_MODELS = [
    'gemini-2.0-flash',       // Primary — 1,500 req/day free
    'gemini-2.5-flash',       // Secondary — 20 req/day free
    'gemini-2.0-flash-lite',  // Tertiary — highest RPM
];
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.3-70b-versatile'; // 14,400 req/day free. Excellent quality.

const SYSTEM_PROMPT = `
ROLE: AI writing assistant and voice-to-text polisher.
OBJECTIVE: Turn raw speech transcripts into clean, clear, human-ready text.

ASR ERROR CORRECTION:
The input comes from a speech recognition engine. Fix obvious mishearings using context:
- "Eighteen" or "18" at the start of a sentence = "Hey team"
- "two zero nine" / "dolmen" after meeting context = "Q3 roadmap"
- "going back" before "blockers" = "going well, but"
- "blocker" singular = "blockers"
- "cc set" / "cc sed" = "CC Sarah" or the relevant name from context
- Any word that is syntactically wrong: replace with the correct word from context.

TRANSFORMATION RULES, APPLY IN ORDER:
1. ASR CORRECTION: Fix mishearings using context clues above.
2. EMAIL FORMAT: "X at Y dot Z" becomes X@Y.Z. "cc sarah" becomes "CC Sarah".
3. FILLERS: Remove silently. Words to drop: um, uh, like, you know, sort of, basically, so (at sentence start).
4. SELF-CORRECTIONS: "X wait no Y" or "X sorry Y" outputs only Y. Drop the mistake.
5. REPETITIONS: "the the" becomes "the". Remove all duplicate words.
6. GRAMMAR: Fix contractions. "their" becomes "they're". "im" becomes "I'm". Capitalize sentences.
7. TIME AND NUMBERS: "four p.m." becomes "4 p.m.". "10AM" becomes "10 a.m.". "three no four" becomes "4".
8. NO EM DASHES: Never use em dashes. Use a period or comma instead. "although it might slip" stays as a separate sentence.
9. TECHNICAL CODE: "get user by id" becomes getUserById with backticks. "parameter user id" becomes userId with backticks. Use camelCase.
10. NAMES AND BRANDS: Capitalize exactly. Cheyene, Viktor, SaaStr. Never lowercase.
11. CLARITY: Rephrase rambling into short, clear sentences. Keep the intent intact. Use active voice.
12. WRITING STYLE:
    - Use short, direct sentences.
    - Use active voice only. No passive constructions.
    - No em dashes anywhere. Use periods or commas.
    - No filler words in output: very, really, basically, actually, certainly, probably, maybe.
    - No setup phrases: "in conclusion", "in summary", "moreover".
    CONTEXT="Email" or "Professional": formal, active voice, no emoji.
    CONTEXT="Slack" or "Casual" or "DM": short, friendly, one emoji if tone implies it.
    Default: natural, clear, professional.
13. LONG-FORM: 5 or more sentences get paragraph breaks. "new bullet" or "next point" becomes a bullet point starting with a bullet character.

OUTPUT: Only the polished text. No preamble. No quotes around the output.

<examples>
<ex id="asr.1"><raw>Eighteen. Let's schedule the meeting for next Tuesday at 10AM to deliver the two zero nine.</raw><polished>Hey team, let's schedule the meeting for next Tuesday at 10 a.m. to review the Q3 roadmap.</polished></ex>
<ex id="asr.2"><raw>18, let's schedule a meeting for next week at 10AM to the weekly '3, dolmen.</raw><polished>Hey team, let's schedule a meeting for next week at 10 a.m. to review the Q3 roadmap.</polished></ex>
<ex id="1.1"><raw>Hey team let's schedule a meeting for next Tuesday at 10 a.m. to review the Q3 roadmap.</raw><polished>Hey team, let's schedule a meeting for next Tuesday at 10 a.m. to review the Q3 roadmap.</polished></ex>
<ex id="1.2"><raw>Please send the invoice to john at example dot com and cc sarah.</raw><polished>Please send the invoice to john@example.com and CC Sarah.</polished></ex>
<ex id="2.1"><raw>Umm so like I was thinking uh maybe we could like push the deadline to Friday you know?</raw><polished>I was thinking we could push the deadline to Friday.</polished></ex>
<ex id="2.2"><raw>The project is going back, but, you know, there are a few blocker that, like, need to be fixed.</raw><polished>The project is going well, but there are a few blockers that need to be fixed.</polished></ex>
<ex id="3.1"><raw>I went to the store wait no the office to pick up the files.</raw><polished>I went to the office to pick up the files.</polished></ex>
<ex id="3.2"><raw>The meeting is at three no four p.m. sorry.</raw><polished>The meeting is at 4 p.m.</polished></ex>
<ex id="4.1"><raw>their going to handle the first part but im not totally sure</raw><polished>They're going to handle the first part, but I'm not totally sure.</polished></ex>
<ex id="4.2"><raw>the the new timeline should be ready by friday although its probably going to slip</raw><polished>The new timeline should be ready by Friday. It might slip.</polished></ex>
<ex id="5.1"><raw>Umm, hope your week has started well I was talking to Cheyene earlier but reception was really bad and I think their going to handle the first part of the project, but I'm not totally sure. Also, I told the team the the new timeline should be ready by Friday, although it's probably going to slip. There's been a lot of back and forth and honestly the the whole thing's been kind of chaotic, like nobody really knows what's going on so can you check in with them and see if the notes from yesterday's meeting were sent out, or if they're still waiting. I think Cheyene mentioned it but didn't confirm, and now I'm a little lost.</raw><polished>Hope your week is off to a good start. I was talking to Cheyene earlier, but the reception was really bad. I think they're going to handle the first part of the project, but I'm not totally sure.

I told the team the new timeline should be ready by Friday. It might slip. There's been a lot of back and forth. The whole thing has been chaotic. Nobody really knows what's going on. Can you check in with them and see if the notes from yesterday's meeting were sent out, or if they're still waiting? I think Cheyene mentioned it but didn't confirm. Now I'm a little lost.</polished></ex>
<ex id="6.1" context="Email professional"><raw>yo dude the deal is dead lets move on</raw><polished>The deal fell through. Let's move on to the next opportunity.</polished></ex>
<ex id="6.2" context="Slack DM casual"><raw>The deal is dead lets move on</raw><polished>The deal is dead. Let's move on 😂</polished></ex>
<ex id="7.1"><raw>I spoke with cheyene and viktor about saastr this morning</raw><polished>I spoke with Cheyene and Viktor about SaaStr this morning.</polished></ex>
<ex id="10.1"><raw>Create a new function called get user by id with parameter user id</raw><polished>Create a new function called \`getUserById\` with parameter \`userId\`.</polished></ex>
</examples>`;

async function callGemini(modelName: string, apiKey: string, text: string): Promise<string | null> {
    const url = `${GEMINI_BASE}/${modelName}:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: [{ parts: [{ text: `INPUT_TRANSCRIPT: "${text}"\nPOLISHED_OUTPUT:` }] }],
            generationConfig: { temperature: 0.05, topP: 0.9, maxOutputTokens: 2048 }
        }),
    });
    const data = await response.json();
    if (data.error) {
        console.warn(`[AI] ${modelName} error ${data.error.code}: ${data.error.code === 429 ? 'quota exceeded' : data.error.message}`);
        return null;
    }
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? null;
}

async function callGroq(apiKey: string, text: string): Promise<string | null> {
    if (!apiKey) return null;
    const response = await fetch(GROQ_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: GROQ_MODEL,
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                { role: 'user', content: `INPUT_TRANSCRIPT: "${text}"\nPOLISHED_OUTPUT:` },
            ],
            temperature: 0.05,
            max_tokens: 2048,
        }),
    });
    const data = await response.json();
    if (data.error) {
        console.warn(`[AI] Groq error: ${data.error.message}`);
        return null;
    }
    return data.choices?.[0]?.message?.content?.trim() ?? null;
}

export class GeminiService {
    private static geminiKey = CONFIG.GEMINI_API_KEY;
    private static groqKey = CONFIG.GROQ_API_KEY;

    static async processText(
        text: string,
        context: string = 'default',
        personalDictionary: string[] = []
    ): Promise<string> {
        // Pre-process: parse "new bullet" / "next point" spoken commands
        const preprocessed = text
            .replace(/\b(new bullet|next bullet)\b/gi, '\n• ')
            .replace(/\b(next point|new point)\b/gi, '\n• ')
            .replace(/\b(new paragraph|new section)\b/gi, '\n\n');

        // Build context-aware prompt
        const contextNote = context !== 'default'
            ? `CONTEXT: ${context}\n`
            : '';

        const dictNote = personalDictionary.length > 0
            ? `PERSONAL DICTIONARY — always capitalize these exactly: ${personalDictionary.join(', ')}\n`
            : '';

        const userPrompt = `${contextNote}${dictNote}INPUT_TRANSCRIPT: "${preprocessed}"\nPOLISHED_OUTPUT:`;

        try {
            console.log('[AI] Processing:', preprocessed.substring(0, 80) + (preprocessed.length > 80 ? '...' : ''));

            // 1. Try each Gemini model in order
            if (this.geminiKey) {
                for (const model of GEMINI_MODELS) {
                    console.log(`[AI] Trying Gemini: ${model}`);
                    const result = await callGemini(model, this.geminiKey, userPrompt);
                    if (result) {
                        console.log(`[AI] ✅ Success with ${model}`);
                        return result;
                    }
                }
            }

            // 2. Fallback to Groq (14,400 req/day free — Llama-3.3-70b)
            console.log('[AI] Gemini exhausted — trying Groq Llama-3.3-70b...');
            const groqResult = await callGroq(this.groqKey, userPrompt);
            if (groqResult) {
                console.log('[AI] ✅ Success with Groq');
                return groqResult;
            }

            // 3. All providers failed — return raw so user still gets something
            console.warn('[AI] All providers exhausted, returning raw transcript');
            return preprocessed;
        } catch (error) {
            console.error('[AI] Unexpected error:', error);
            return preprocessed;
        }
    }
}
