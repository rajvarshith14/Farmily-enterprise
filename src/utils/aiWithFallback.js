import { GoogleGenAI } from '@google/genai';
import Groq from 'groq-sdk';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
// We use dangerouslyAllowBrowser because this is a client-side Vite app
const groq = new Groq({ apiKey: import.meta.env.VITE_GROQ_API_KEY, dangerouslyAllowBrowser: true });

const errorTranslations = {
    en: 'Could not connect right now. Please try again in a few minutes.',
    hi: 'अभी कनेक्ट नहीं हो सका। कृपया कुछ मिनटों में पुनः प्रयास करें।',
    te: 'ప్రస్తుతం కనెక్ట్ కాలేదు. దయచేసి కొన్ని నిమిషాల్లో మళ్లీ ప్రయత్నించండి.',
    ta: 'தற்போது இணைக்க முடியவில்லை. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.',
    kn: 'ಈಗ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಲವು ನಿಮಿಷಗಳ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    mr: 'सध्या कनेक्ट होऊ शकलो नाही. कृपया काही मिनिटांनंतर पुन्हा प्रयत्न करा.',
    bn: 'এখন সংযোগ করা যাচ্ছে না। অনুগ্রহ করে কয়েক মিনিট পর আবার চেষ্টা করুন।',
    gu: 'અત્યારે કનેક્ટ કરી શકાતું નથી. કૃપા કરીને થોડી મિનિટો પછી ફરી પ્રયાસ કરો.',
    ml: 'ഇപ്പോൾ ബന്ധിപ്പിക്കാൻ കഴിഞ്ഞില്ല. കുറച്ച് മിനിറ്റുകൾക്ക് ശേഷം വീണ്ടും ശ്രമിക്കുക.',
    pa: 'ਹੁਣੇ ਕਨੈਕਟ ਨਹੀਂ ਕੀਤਾ ਜਾ ਸਕਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਕੁਝ ਮਿੰਟਾਂ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    or: 'ବର୍ତ୍ତମାନ ସଂଯୋଗ ହୋଇପାରୁନାହିଁ। ଦୟାକରି କିଛି ମିନିଟ୍ ପରେ ପୁନର୍ବାର ଚେଷ୍ଟା କରନ୍ତୁ।',
    as: 'বৰ্তমান সংযোগ কৰিব পৰা নগৈছে। অনুগ্ৰহ কৰি কেইমিনিটমান পিছত পুনৰ চেষ্টা কৰক।',
    ur: 'ابھی کنیکٹ نہیں ہوسکا۔ براہ کرم چند منٹ بعد دوبارہ کوشش کریں۔'
};

const imageErrorTranslations = {
    en: 'Could not analyse the image right now. Please try again.',
    hi: 'अभी छवि का विश्लेषण नहीं कर सका। कृपया पुनः प्रयास करें।',
    te: 'ప్రస్తుతం చిత్రాన్ని విశ్లేషించలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    ta: 'தற்போது படத்தைப் பகுப்பாய்வு செய்ய முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    kn: 'ಚಿತ್ರವನ್ನು ಈಗ ವಿಶ್ಲೇಷಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    mr: 'सध्या प्रतिमेचे विश्लेषण करू शकलो नाही. कृपया पुन्हा प्रयत्न करा.'
};

async function translateText(textKey, lang) {
    if (textKey === 'connectError') {
        return errorTranslations[lang] || errorTranslations['en'];
    }
    if (textKey === 'imageError') {
        return imageErrorTranslations[lang] || imageErrorTranslations['en'] || 'Could not analyse the image right now. Please try again.';
    }
    return errorTranslations['en'];
}

export async function callAI(systemPrompt, userMessage, conversationHistory = [], supportsImages = false, extraConfig = {}) {
    let lang = 'en';
    try {
        const stored = localStorage.getItem('farmily_ai_profile');
        if (stored) {
            const profile = JSON.parse(stored);
            if (profile.languageCode) lang = profile.languageCode;
        }
    } catch (e) { }

    // Extract raw text for single-turn calls or multi-turn
    let finalSystemPrompt = systemPrompt || '';

    // Some of the existing code passes everything in userMessage with "System: ..." prepended.
    // If we have a system prompt, we will configure it. Otherwise default empty.

    const geminiHistory = conversationHistory.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.parts ? msg.parts[0].text : (msg.text || '') }]
    }));

    const groqMessages = [];
    if (finalSystemPrompt) {
        groqMessages.push({ role: 'system', content: finalSystemPrompt });
    }
    for (const msg of conversationHistory) {
        groqMessages.push({
            role: msg.role === 'model' ? 'assistant' : 'user',
            content: msg.parts ? msg.parts[0].text : (msg.text || '')
        });
    }

    // Handle multimodality / simple string formats for userMessage
    let geminiUserMessagePayload;
    if (supportsImages) {
        // userMessage is already expected to be { parts: [...] } or array of parts
        geminiUserMessagePayload = Array.isArray(userMessage) ? userMessage : (userMessage.parts ? userMessage.parts : [{ text: typeof userMessage === "string" ? userMessage : JSON.stringify(userMessage) }]);
    } else {
        geminiUserMessagePayload = [{ text: typeof userMessage === 'string' ? userMessage : JSON.stringify(userMessage) }];
        groqMessages.push({ role: 'user', content: typeof userMessage === 'string' ? userMessage : JSON.stringify(userMessage) });
    }

    try {
        // Construct the call
        let generateConfig = { model: 'gemini-2.5-flash' };

        let contentsPayload = [];
        if (geminiHistory.length > 0) {
            contentsPayload = [...geminiHistory, { role: 'user', parts: geminiUserMessagePayload }];
        } else {
            // No history, direct parts
            contentsPayload = [{ role: 'user', parts: geminiUserMessagePayload }];
        }

        let configOpts = { ...extraConfig };
        if (finalSystemPrompt) {
            configOpts.systemInstruction = finalSystemPrompt;
        }

        // We check if previous tools used JSON mode - many do, but maybe not all. We will allow Groq/Gemini to natively parse out JSON if the prompt asks for it.
        const result = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: contentsPayload,
            config: configOpts
        });

        return result.text;
    } catch (geminiError) {
        console.error("Gemini call failed:", geminiError);

        if (supportsImages) {
            return await translateText('imageError', lang);
        }

        try {
            const chatCompletion = await groq.chat.completions.create({
                messages: groqMessages,
                model: 'llama-3.3-70b-versatile',
                temperature: 0.7
            });
            return chatCompletion.choices[0]?.message?.content || "";
        } catch (groqError) {
            console.error("Groq call failed:", groqError);
            return await translateText('connectError', lang);
        }
    }
}
