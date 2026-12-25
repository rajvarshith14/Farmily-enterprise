import fs from 'fs';
import { callAI } from './src/utils/aiWithFallback.js';

// Load .env
const env = fs.readFileSync('.env', 'utf-8');
const lines = env.split('\n');
for (const line of lines) {
    if (line.includes('=')) {
        const parts = line.split('=');
        process.env[parts[0]] = parts[1].trim().replace(/"/g, '');
    }
}
// Fix Vite import.meta.env
global.import = { meta: { env: process.env } };

const userMsg = {
    parts: [
        { inlineData: { data: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', mimeType: 'image/jpeg' } },
        { text: 'System: Agri-Pathogen Diagnostic Clinic. Output JSON.' }
    ]
};

async function runTest() {
    try {
        console.log('Calling callAI...');
        const result = await callAI('', userMsg, [], true);
        console.log('Result:', result);
    } catch (e) {
        console.error('Crash:', e);
    }
}

runTest();
