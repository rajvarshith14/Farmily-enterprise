import fs from 'fs';
import { GoogleGenAI } from '@google/genai';

const envContent = fs.readFileSync('.env', 'utf-8');
const key = envContent.split('\n').find(l => l.startsWith('VITE_GEMINI_API_KEY'))?.split('=')[1].trim().replace(/"/g, '');

const ai = new GoogleGenAI({ apiKey: key });

async function run() {
    const models = ['gemini-2.5-flash', 'gemini-1.5-flash-latest', 'gemini-2.0-flash', 'gemini-1.5-pro', 'gemini-pro'];
    for (const model of models) {
        try {
            console.log('Testing model:', model);
            const result = await ai.models.generateContent({
                model: model,
                contents: 'Hello'
            });
            console.log('Success for model:', model);
            break;
        } catch (e) {
            console.error('API Error for', model, ':', e.message);
        }
    }
}

run();
