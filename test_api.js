const API_KEY = 'AIzaSyCh42aOzfVhb1ajRa8JClnjeVst5taUAiw';
const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

async function testGemini() {
    console.log('Testing Gemini API with Node...');
    try {
        const response = await fetch(`${BASE_URL}?key=${API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                system_instruction: { parts: [{ text: "You are a helpful assistant. Just say 'Success'." }] },
                contents: [{ parts: [{ text: "Hello" }] }]
            }),
        });
        const data = await response.json();
        console.log('Response Status:', response.status);
        console.log('Response Body:', JSON.stringify(data, null, 2));
    } catch (e) {
        console.error('Fetch Error:', e);
    }
}

testGemini();
