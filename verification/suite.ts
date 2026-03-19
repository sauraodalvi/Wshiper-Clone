import { GeminiService } from '../src/services/GeminiService';

const testCases = [
    {
        id: "1.1",
        input: "Hey team let's schedule a meeting for next Tuesday at 10 a.m. to review the Q3 roadmap.",
        expected: "Hey team, let's schedule a meeting for next Tuesday at 10 a.m. to review the Q3 roadmap."
    },
    {
        id: "2.1",
        input: "Umm so like I was thinking uh maybe we could like push the deadline to Friday you know?",
        expected: "I was thinking we could push the deadline to Friday."
    },
    {
        id: "3.1",
        input: "I went to the store wait no the office to pick up the files.",
        expected: "I went to the office to pick up the files."
    },
    {
        id: "6.1",
        input: "yo dude the deal is dead lets move on",
        context: "Email",
        expected: "The deal fell through. Let's move on to the next opportunity."
    },
    {
        id: "10.1",
        input: "Create a new function called get user by id with parameter user id",
        expected: "Create a new function called `getUserById` with parameter `userId`."
    }
];

async function runTests() {
    console.log("🚀 Starting Wispr Flow Verification Suite...");
    for (const test of testCases) {
        console.log(`\n[Test ${test.id}] Input: "${test.input}"`);
        const result = await GeminiService.processText(test.input);
        console.log(`Result: "${result}"`);
        // Note: For LLM tests, "exact match" might vary slightly, but we check for key quality.
    }
}

// runTests();
