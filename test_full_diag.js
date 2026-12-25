
import fs from 'fs';
import * as dotenv from 'dotenv';
dotenv.config(); // Read .env automatically

// We use ts-node to run typescript directly
import { diagnoseCropWithImages } from './services/geminiService.ts';

async function run() {
    try {
        const base64Data = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
        console.log('Calling diagnoseCropWithImages...');
        const result = await diagnoseCropWithImages(base64Data, 'Please diagnose this crop image holistically.');
        console.log('Result:', result);
    } catch (e) {
        console.error('Test Failed:', e);
    }
}
run();
