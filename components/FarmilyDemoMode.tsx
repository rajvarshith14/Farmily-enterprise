import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

// --- Types ---
type LanguageCode = 'en-IN' | 'hi-IN' | 'te-IN';

interface DemoStep {
  id: string; // DOM element ID to target
  sectionNameEn: string;
  explanationEn: string;
  narrationEn: string;
  sectionNameHi: string;
  explanationHi: string;
  narrationHi: string;
  sectionNameTe: string;
  explanationTe: string;
  narrationTe: string;
}

// --- Demo Steps Data ---
const demoSteps: DemoStep[] = [
  {
    id: 'demo-step-1',
    sectionNameEn: 'Your Farmily Bar',
    explanationEn: 'This bar stays at the top always. It shows your name and your village. The bell will tell you when something important happens — like a price change for your crop or a weather warning.',
    narrationEn: 'This bar stays at the top always. It shows your name and your village. The bell will tell you when something important happens — like a price change for your crop or a weather warning.',
    sectionNameHi: 'आपका फ़ार्मली बार',
    explanationHi: 'यह बार हमेशा सबसे ऊपर रहता है। यह आपका नाम और आपका गाँव दिखाता है। जब कुछ ज़रूरी होता है तो घंटी आपको बताती है — जैसे आपकी फसल की कीमत में बदलाव या मौसम की चेतावनी।',
    narrationHi: 'यह बार हमेशा सबसे ऊपर रहता है। यह आपका नाम और आपका गाँव दिखाता है। जब कुछ ज़रूरी होता है तो घंटी आपको बताती है — जैसे आपकी फसल की कीमत में बदलाव या मौसम की चेतावनी।',
    sectionNameTe: 'మీ ఫార్మిలీ బార్',
    explanationTe: 'ఇది మీ ఫార్మిలీ బార్. మీ పేరు, మీ ఊరు ఇక్కడే కనిపిస్తది. గంట మీరు సెట్ చేసిన క్రాప్ కి ప్రైస్ మారితే, వాన వస్తుందంటే, ఇక్కడే సౌండ్ వస్తుంది.',
    narrationTe: 'ఇది మీ ఫార్మిలీ బార్. మీ పేరు, మీ ఊరు ఇక్కడే కనిపిస్తది. గంట మీరు సెట్ చేసిన క్రాప్ కి ప్రైస్ మారితే, వాన వస్తుందంటే, ఇక్కడే సౌండ్ వస్తుంది.',
  },
  {
    id: 'demo-step-2',
    sectionNameEn: 'Today\'s Weather for Your Field',
    explanationEn: 'This shows today\'s weather in your area. If it is going to rain heavily or get too hot, Farmily shows you a warning here so you can protect your crop before it is too late.',
    narrationEn: 'This shows today\'s weather in your area. If it is going to rain heavily or get too hot, Farmily shows you a warning here so you can protect your crop before it is too late.',
    sectionNameHi: 'आपके खेत के लिए आज का मौसम',
    explanationHi: 'यह आपके क्षेत्र में आज का मौसम दिखाता है। यदि भारी बारिश होने वाली है या बहुत गर्मी होने वाली है, तो फ़ार्मली आपको यहाँ एक चेतावनी दिखाता है ताकि आप बहुत देर होने से पहले अपनी फसल की रक्षा कर सकें।',
    narrationHi: 'यह आपके क्षेत्र में आज का मौसम दिखाता है। यदि भारी बारिश होने वाली है या बहुत गर्मी होने वाली है, तो फ़ार्मली आपको यहाँ एक चेतावनी दिखाता है ताकि आप बहुत देर होने से पहले अपनी फसल की रक्षा कर सकें।',
    sectionNameTe: 'ఈ రోజు మీ పొలం వాతావరణం',
    explanationTe: 'ఇది మీ ఏరియాలో ఈ రోజు వాతావరణం చూపిస్తుంది. భారీ వర్షం పడబోతున్నా లేదా విపరీతమైన ఎండ ఉన్నా, మీకు ముందుగానే ఇక్కడ వార్నింగ్ ఇస్తుంది. అప్పుడు మీరు ముందుగానే జాగ్రత్త పడవచ్చు.',
    narrationTe: 'ఇది మీ ఏరియాలో ఈ రోజు వాతావరణం చూపిస్తుంది. భారీ వర్షం పడబోతున్నా లేదా విపరీతమైన ఎండ ఉన్నా, మీకు ముందుగానే ఇక్కడ వార్నింగ్ ఇస్తుంది. అప్పుడు మీరు ముందుగానే జాగ్రత్త పడవచ్చు.',
  },
  {
    id: 'demo-step-3',
    sectionNameEn: 'Your Farming Tools',
    explanationEn: 'These are all your tools. Each one solves a different farming problem. They all work in your language. We will show you the important ones one by one now.',
    narrationEn: 'These are all your tools. Each one solves a different farming problem. They all work in your language. We will show you the important ones one by one now.',
    sectionNameHi: 'आपके खेती के उपकरण',
    explanationHi: 'ये आपके सभी उपकरण हैं। हर एक खेती की अलग समस्या को हल करता है। वे सभी आपकी भाषा में काम करते हैं। अब हम आपको एक-एक करके महत्वपूर्ण उपकरण दिखाएंगे।',
    narrationHi: 'ये आपके सभी उपकरण हैं। हर एक खेती की अलग समस्या को हल करता है। वे सभी आपकी भाषा में काम करते हैं। अब हम आपको एक-एक करके महत्वपूर्ण उपकरण दिखाएंगे।',
    sectionNameTe: 'మీ వ్యవసాయ పనిముట్లు',
    explanationTe: 'ఇవన్నీ మీ పనిముట్లు. ప్రతి ఒక్కటి వ్యవసాయంలో ఒక సమస్యను పరిష్కరిస్తుంది. ఇవన్నీ మీ భాషలోనే పని చేస్తాయి. ఇప్పుడు ముఖ్యమైనవి ఒక్కొక్కటిగా చూపిస్తాం.',
    narrationTe: 'ఇవన్నీ మీ పనిముట్లు. ప్రతి ఒక్కటి వ్యవసాయంలో ఒక సమస్యను పరిష్కరిస్తుంది. ఇవన్నీ మీ భాషలోనే పని చేస్తాయి. ఇప్పుడు ముఖ్యమైనవి ఒక్కొక్కటిగా చూపిస్తాం.',
  },
  {
    id: 'demo-step-4',
    sectionNameEn: 'Crop Doctor',
    explanationEn: 'If your plant has yellow leaves, spots, or insects — take a photo and upload it here. Farmily will tell you the name of the disease and exactly what medicine to use, in your language. It works like a doctor for your crop.',
    narrationEn: 'If your plant has yellow leaves, spots, or insects — take a photo and upload it here. Farmily will tell you the name of the disease and exactly what medicine to use, in your language. It works like a doctor for your crop.',
    sectionNameHi: 'फ़सल का डॉक्टर (क्रॉप डॉक्टर)',
    explanationHi: 'यदि आपके पौधे में पीले पत्ते, धब्बे या कीड़े हैं — तो एक फोटो लें और इसे यहाँ अपलोड करें। फ़ार्मली आपको बीमारी का नाम और आपकी भाषा में कौन सी दवा का उपयोग करना है, यह बताएगा। यह आपकी फसल के लिए एक डॉक्टर की तरह काम करता है।',
    narrationHi: 'यदि आपके पौधे में पीले पत्ते, धब्बे या कीड़े हैं — तो एक फोटो लें और इसे यहाँ अपलोड करें। फ़ार्मली आपको बीमारी का नाम और आपकी भाषा में कौन सी दवा का उपयोग करना है, यह बताएगा। यह आपकी फसल के लिए एक डॉक्टर की तरह काम करता है।',
    sectionNameTe: 'క్రాప్ డాక్టర్',
    explanationTe: 'మీ మొక్క ఆకులు పసుపు రంగులో ఉన్నా, మచ్చలు ఉన్నా లేదా పురుగులు పట్టినా — ఒక ఫోటో తీసి ఇక్కడ అప్లోడ్ చేయండి. మీ క్రాప్ కి వచ్చిన జబ్బు పేరేంటో, దానికి ఏ మందు వాడాలో మీ భాషలోనే ఫార్మిలీ డాక్టర్ లాగా కచ్చితంగా చెప్తుంది.',
    narrationTe: 'మీ మొక్క ఆకులు పసుపు రంగులో ఉన్నా, మచ్చలు ఉన్నా లేదా పురుగులు పట్టినా — ఒక ఫోటో తీసి ఇక్కడ అప్లోడ్ చేయండి. మీ క్రాప్ కి వచ్చిన జబ్బు పేరేంటో, దానికి ఏ మందు వాడాలో మీ భాషలోనే ఫార్మిలీ డాక్టర్ లాగా కచ్చితంగా చెప్తుంది.',
  },
  {
    id: 'demo-step-5',
    sectionNameEn: 'Know Your Crop\'s Price',
    explanationEn: 'Before you go to sell your crop, check this tool. It will tell you today\'s fair price for your crop in your area. If a buyer offers you less than this price, you do not have to accept it.',
    narrationEn: 'Before you go to sell your crop, check this tool. It will tell you today\'s fair price for your crop in your area. If a buyer offers you less than this price, you do not have to accept it.',
    sectionNameHi: 'अपनी फसल की कीमत जानें',
    explanationHi: 'अपनी फसल बेचने जाने से पहले, इस उपकरण को जांचें। यह आपको आपके क्षेत्र में आपकी फसल के लिए आज की उचित कीमत बताएगा। यदि कोई खरीदार आपको इस कीमत से कम पेशकश करता है, तो आपको इसे स्वीकार करने की आवश्यकता नहीं है।',
    narrationHi: 'अपनी फसल बेचने जाने से पहले, इस उपकरण को जांचें। यह आपको आपके क्षेत्र में आपकी फसल के लिए आज की उचित कीमत बताएगा। यदि कोई खरीदार आपको इस कीमत से कम पेशकश करता है, तो आपको इसे स्वीकार करने की आवश्यकता नहीं है।',
    sectionNameTe: 'మీ పంట ధర తెలుసుకోండి',
    explanationTe: 'పంట అమ్మడానికి వెళ్లే ముందు ఇది చెక్ చేయండి. ఈ రోజు మీ ఏరియాలో మీ పంటకి సరైన ధర ఎంతో చెప్తుంది. ఎవరైనా తక్కువ ధర అడిగితే మీరు ఒప్పుకోవాల్సిన పనిలేదు.',
    narrationTe: 'పంట అమ్మడానికి వెళ్లే ముందు ఇది చెక్ చేయండి. ఈ రోజు మీ ఏరియాలో మీ పంటకి సరైన ధర ఎంతో చెప్తుంది. ఎవరైనా తక్కువ ధర అడిగితే మీరు ఒప్పుకోవాల్సిన పనిలేదు.',
  },
  {
    id: 'demo-step-6',
    sectionNameEn: 'Live Market Prices',
    explanationEn: 'These are the real prices from mandis near you, updated every day from the government\'s own price system. Compare these with what your local buyer is offering you.',
    narrationEn: 'These are the real prices from mandis near you, updated every day from the government\'s own price system. Compare these with what your local buyer is offering you.',
    sectionNameHi: 'लाइव मार्केट की कीमतें',
    explanationHi: 'ये आपके नजदीकी मंडियों की वास्तविक कीमतें हैं, जो हर दिन सरकार की मूल्य प्रणाली से अपडेट की जाती हैं। इनकी तुलना उस कीमत से करें जो आपका स्थानीय खरीदार आपको दे रहा है।',
    narrationHi: 'ये आपके नजदीकी मंडियों की वास्तविक कीमतें हैं, जो हर दिन सरकार की मूल्य प्रणाली से अपडेट की जाती हैं। इनकी तुलना उस कीमत से करें जो आपका स्थानीय खरीदार आपको दे रहा है।',
    sectionNameTe: 'లైవ్ మార్కెట్ ధరలు',
    explanationTe: 'ఇవి మీ దగ్గరలో ఉన్న మార్కెట్ (మండి) లో రియల్ ధరలు. ప్రతి రోజు ఇవి గవర్నమెంట్ డేటా నుండి అప్డేట్ అవుతాయి. మీ దగ్గర కొనేవాళ్లు ఎంత అడుగుతున్నారో ఈ ధరలతో పోల్చుకోండి.',
    narrationTe: 'ఇవి మీ దగ్గరలో ఉన్న మార్కెట్ (మండి) లో రియల్ ధరలు. ప్రతి రోజు ఇవి గవర్నమెంట్ డేటా నుండి అప్డేట్ అవుతాయి. మీ దగ్గర కొనేవాళ్లు ఎంత అడుగుతున్నారో ఈ ధరలతో పోల్చుకోండి.',
  },
  {
    id: 'demo-step-7',
    sectionNameEn: 'Government Money for You',
    explanationEn: 'This shows all the government schemes and money that farmers like you can get — like PM-KISAN, crop insurance, and subsidies for seeds and fertilizer. Enter your details and Farmily will show you what you are eligible for.',
    narrationEn: 'This shows all the government schemes and money that farmers like you can get — like PM-KISAN, crop insurance, and subsidies for seeds and fertilizer. Enter your details and Farmily will show you what you are eligible for.',
    sectionNameHi: 'आपके लिए सरकारी पैसा',
    explanationHi: 'यह उन सभी सरकारी योजनाओं और पैसों को दिखाता है जो आपके जैसे किसानों को मिल सकते हैं — जैसे पीएम-किसान, फसल बीमा, और बीज और उर्वरक के लिए सब्सिडी। अपना विवरण दर्ज करें और फ़ार्मली आपको दिखाएगा कि आप किसके योग्य हैं।',
    narrationHi: 'यह उन सभी सरकारी योजनाओं और पैसों को दिखाता है जो आपके जैसे किसानों को मिल सकते हैं — जैसे पीएम-किसान, फसल बीमा, और बीज और उर्वरक के लिए सब्सिडी। अपना विवरण दर्ज करें और फ़ार्मली आपको दिखाएगा कि आप किसके योग्य हैं।',
    sectionNameTe: 'మీకు వచ్చే ప్రభుత్వ డబ్బు',
    explanationTe: 'పీఎం కిసాన్, క్రాప్ ఇన్సూరెన్స్, ఇంకా విత్తనాలు మందుల మీద వచ్చే సబ్సిడీలు ఇక్కడ కనిపిస్తాయి. మీ డీటెయిల్స్ ఇస్తే మీకు ఏ స్కీమ్స్ వస్తాయో ఫార్మిలీ చూపిస్తుంది.',
    narrationTe: 'పీఎం కిసాన్, క్రాప్ ఇన్సూరెన్స్, ఇంకా విత్తనాలు మందుల మీద వచ్చే సబ్సిడీలు ఇక్కడ కనిపిస్తాయి. మీ డీటెయిల్స్ ఇస్తే మీకు ఏ స్కీమ్స్ వస్తాయో ఫార్మిలీ చూపిస్తుంది.',
  },
  {
    id: 'demo-step-8',
    sectionNameEn: 'Exact Fertilizer for Your Field',
    explanationEn: 'Tell this tool your crop and your land size and it will calculate exactly how much fertilizer to use. Not too much, not too little. This saves you money and keeps your soil healthy.',
    narrationEn: 'Tell this tool your crop and your land size and it will calculate exactly how much fertilizer to use. Not too much, not too little. This saves you money and keeps your soil healthy.',
    sectionNameHi: 'आपके खेत के लिए सही उर्वरक',
    explanationHi: 'इस उपकरण को अपनी फसल और अपनी ज़मीन का आकार बताएं और यह गणना करेगा कि आपको कितना उर्वरक उपयोग करना है। बहुत ज्यादा नहीं, बहुत कम नहीं। इससे आपके पैसे बचते हैं और आपकी मिट्टी स्वस्थ रहती है।',
    narrationHi: 'इस उपकरण को अपनी फसल और अपनी ज़मीन का आकार बताएं और यह गणना करेगा कि आपको कितना उर्वरक उपयोग करना है। बहुत ज्यादा नहीं, बहुत कम नहीं। इससे आपके पैसे बचते हैं और आपकी मिट्टी स्वस्थ रहती है।',
    sectionNameTe: 'మీ పొలానికి కరెక్ట్ గా ఎంత ఎరువు వేయాలి',
    explanationTe: 'మీరు ఏ పంట వేశారో, ఎన్ని ఎకరాలో చెప్తే.. సరిగ్గా ఎంత ఎరువు (ఫెర్టిలైజర్) వేయాలో కరెక్ట్ గా క్యాలిక్యులేట్ చేస్తుంది. ఎక్కువ కాదు, తక్కువ కాదు. దీనివల్ల మీ డబ్బులు ఆదా అవుతాయి, మట్టి కూడా పాడవకుండా ఉంటుంది.',
    narrationTe: 'మీరు ఏ పంట వేశారో, ఎన్ని ఎకరాలో చెప్తే.. సరిగ్గా ఎంత ఎరువు (ఫెర్టిలైజర్) వేయాలో కరెక్ట్ గా క్యాలిక్యులేట్ చేస్తుంది. ఎక్కువ కాదు, తక్కువ కాదు. దీనివల్ల మీ డబ్బులు ఆదా అవుతాయి, మట్టి కూడా పాడవకుండా ఉంటుంది.',
  },
  {
    id: 'demo-step-9',
    sectionNameEn: 'Crop Safety Warnings',
    explanationEn: 'If rain, heat, or disease risk is going to affect your crop, Farmily shows you a warning here and tells you exactly what to do — whether to irrigate, delay spraying, or protect your plants.',
    narrationEn: 'If rain, heat, or disease risk is going to affect your crop, Farmily shows you a warning here and tells you exactly what to do — whether to irrigate, delay spraying, or protect your plants.',
    sectionNameHi: 'फसल सुरक्षा चेतावनी',
    explanationHi: 'यदि बारिश, गर्मी, या बीमारी का खतरा आपकी फसल को प्रभावित करने वाला है, तो फ़ार्मली आपको यहाँ एक चेतावनी दिखाता है और बताता है कि क्या करना है — चाहे सिंचाई करनी हो, स्प्रे करने में देरी करनी हो, या अपने पौधों की रक्षा करनी हो।',
    narrationHi: 'यदि बारिश, गर्मी, या बीमारी का खतरा आपकी फसल को प्रभावित करने वाला है, तो फ़ार्मली आपको यहाँ एक चेतावनी दिखाता है और बताता है कि क्या करना है — चाहे सिंचाई करनी हो, स्प्रे करने में देरी करनी हो, या अपने पौधों की रक्षा करनी हो।',
    sectionNameTe: 'పంట కు వచ్చే ముప్పు ముందే తెలుసుకోండి',
    explanationTe: 'అకాల వర్షం, ఎండలు, లేదా జబ్బుల వల్ల మీ పంటకు ఏమైనా నష్టం ఉంటే.. ఇక్కడ వార్నింగ్ ఇస్తుంది. నీళ్లు ఎప్పుడు పెట్టాలి, మందు ఎప్పుడు కొట్టాలి అని కరెక్ట్ గా చెప్తుంది.',
    narrationTe: 'అకాల వర్షం, ఎండలు, లేదా జబ్బుల వల్ల మీ పంటకు ఏమైనా నష్టం ఉంటే.. ఇక్కడ వార్నింగ్ ఇస్తుంది. నీళ్లు ఎప్పుడు పెట్టాలి, మందు ఎప్పుడు కొట్టాలి అని కరెక్ట్ గా చెప్తుంది.',
  },
  {
    id: 'demo-step-10',
    sectionNameEn: 'Sell Directly, No Middleman',
    explanationEn: 'List your crop here and sell directly to buyers. Farmily checks that your price is within the official government range — fair for you, fair for the buyer. Only verified farmers can list here, so buyers trust you.',
    narrationEn: 'List your crop here and sell directly to buyers. Farmily checks that your price is within the official government range — fair for you, fair for the buyer. Only verified farmers can list here, so buyers trust you.',
    sectionNameHi: 'सीधे बेचें, कोई बिचौलिया नहीं',
    explanationHi: 'अपनी फसल को यहाँ सूची में डालें और सीधे खरीदारों को बेचें। फ़ार्मली जांचता है कि आपकी कीमत आधिकारिक सरकारी सीमा के भीतर है — आपके लिए उचित, खरीदार के लिए उचित। केवल सत्यापित किसान ही यहाँ सूची बना सकते हैं, इसलिए खरीदार आप पर भरोसा करते हैं।',
    narrationHi: 'अपनी फसल को यहाँ सूची में डालें और सीधे खरीदारों को बेचें। फ़ार्मली जांचता है कि आपकी कीमत आधिकारिक सरकारी सीमा के भीतर है — आपके लिए उचित, खरीदार के लिए उचित। केवल सत्यापित किसान ही यहाँ सूची बना सकते हैं, इसलिए खरीदार आप पर भरोसा करते हैं।',
    sectionNameTe: 'దళారీ లేకుండా మీరే డైరెక్ట్ గా అమ్ముకోవచ్చు',
    explanationTe: 'మీ పంట డీటెయిల్స్ ఇక్కడ ఇచ్చి మీరే డైరెక్ట్ గా అమ్ముకోవచ్చు. మీరు అడిగే ధర గవర్నమెంట్ రేట్ల ప్రకారమే ఉండేలా ఫార్మిలీ చూస్తుంది. దీనివల్ల కొనేవాళ్ళకి నమ్మకం ఉంటుంది, మీకు మంచి ధర వస్తుంది.',
    narrationTe: 'మీ పంట డీటెయిల్స్ ఇక్కడ ఇచ్చి మీరే డైరెక్ట్ గా అమ్ముకోవచ్చు. మీరు అడిగే ధర గవర్నమెంట్ రేట్ల ప్రకారమే ఉండేలా ఫార్మిలీ చూస్తుంది. దీనివల్ల కొనేవాళ్ళకి నమ్మకం ఉంటుంది, మీకు మంచి ధర వస్తుంది.',
  },
  {
    id: 'demo-step-11',
    sectionNameEn: 'Learn from Other Farmers',
    explanationEn: 'Farmers from your region share their experiences here — what worked in their fields, what prices they got, what problems they faced. You can read in your language and share your own story too.',
    narrationEn: 'Farmers from your region share their experiences here — what worked in their fields, what prices they got, what problems they faced. You can read in your language and share your own story too.',
    sectionNameHi: 'अन्य किसानों से सीखें',
    explanationHi: 'आपके क्षेत्र के किसान अपने अनुभव यहाँ साझा करते हैं — उनके खेतों में क्या काम किया, उन्हें क्या कीमतें मिलीं, उन्हें किन समस्याओं का सामना करना पड़ा। आप अपनी भाषा में पढ़ सकते हैं और अपनी कहानी भी साझा कर सकते हैं।',
    narrationHi: 'आपके क्षेत्र के किसान अपने अनुभव यहाँ साझा करते हैं — उनके खेतों में क्या काम किया, उन्हें क्या कीमतें मिलीं, उन्हें किन समस्याओं का सामना करना पड़ा। आप अपनी भाषा में पढ़ सकते हैं और अपनी कहानी भी साझा कर सकते हैं।',
    sectionNameTe: 'తోటి రైతుల నుండి సూచనలు',
    explanationTe: 'మీ ఏరియాలో ఉన్న రైతులు వాళ్ళ పంట ఎలా పండింది, ఎంత ధరకి అమ్మారు, వాళ్లకు వచ్చిన సమస్యలు ఏంటో ఇక్కడ చెప్తారు. మీరు మీ భాషలో తెలుసుకోవచ్చు.',
    narrationTe: 'మీ ఏరియాలో ఉన్న రైతులు వాళ్ళ పంట ఎలా పండింది, ఎంత ధరకి అమ్మారు, వాళ్లకు వచ్చిన సమస్యలు ఏంటో ఇక్కడ చెప్తారు. మీరు మీ భాషలో తెలుసుకోవచ్చు.',
  }
];

interface FarmilyDemoModeProps {
  onComplete: () => void;
}

export const FarmilyDemoMode: React.FC<FarmilyDemoModeProps> = ({ onComplete }) => {
  const [screen, setScreen] = useState<'language' | 'welcome' | 'running' | 'completion'>('language');
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>('en-IN');
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const isAudioEnabledRef = useRef(true);
  const [spotlightRect, setSpotlightRect] = useState<DOMRect | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  // --- Handlers ---
  const handleLanguageSelect = (lang: LanguageCode) => {
    setSelectedLanguage(lang);
    setScreen('welcome');
  };

  const handleStartDemo = () => {
    setScreen('running');
    setCurrentStepIndex(0);
    playAudio(0);
  };

  const handleSkipDemo = () => {
    window.speechSynthesis.cancel();
    setScreen('completion');
  };

  const handleCloseEntirely = () => {
    window.speechSynthesis.cancel();
    onComplete();
  };

  // --- Audio Logic ---
  const toggleAudio = () => {
      const newState = !isAudioEnabled;
      setIsAudioEnabled(newState);
      isAudioEnabledRef.current = newState;
      if (newState) {
          playAudio(currentStepIndex, true);
      } else {
          window.speechSynthesis.cancel();
          setIsAudioPlaying(false);
      }
  };

  const playAudio = (stepIndex: number, manualPlay: boolean = false) => {
    window.speechSynthesis.cancel();
    if (stepIndex >= demoSteps.length) return;

    if (!isAudioEnabledRef.current && !manualPlay) return;

    const step = demoSteps[stepIndex];
    let textToSpeak = '';
    
    // Fallback to English if hindi/telugu voice isn't perfect, but try to use it
    if (selectedLanguage === 'hi-IN') {
        textToSpeak = step.narrationHi;
    } else if (selectedLanguage === 'te-IN') {
        textToSpeak = step.narrationTe;
    } else {
        textToSpeak = step.narrationEn;
    }

    // Wrap in small timeout to bypass Chrome's cancel() race condition bug
    setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.lang = selectedLanguage;
        utterance.rate = 0.9; // Sounds less robotic
        
        // Find a better voice matching the language
        const langPrefix = selectedLanguage.split('-')[0];
        let langVoices = voices.filter(v => v.lang.startsWith(langPrefix));
        if (langVoices.length === 0) langVoices = voices;

        // Force highly preferred clear female voices
        const preferredNames = ['Google UK English Female', 'Microsoft Zira', 'Google US English'];
        let selectedVoice = langVoices.find(v => preferredNames.some(name => v.name.includes(name)));
        
        if (!selectedVoice) {
            selectedVoice = langVoices.find(v => v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('woman'));
        }
        if (!selectedVoice) {
            selectedVoice = langVoices.find(v => v.name.includes('Google') || v.name.includes('Premium') || v.name.includes('Online'));
        }
        if (!selectedVoice && langVoices.length > 0) {
            selectedVoice = langVoices[0];
        }
        
        if (selectedVoice) {
            utterance.voice = selectedVoice;
        }
        
        utterance.onstart = () => setIsAudioPlaying(true);
        utterance.onend = () => setIsAudioPlaying(false);
        utterance.onerror = (e) => {
            console.error('SpeechSynthesis error:', e);
            setIsAudioPlaying(false);
        };

        window.speechSynthesis.speak(utterance);
    }, 100);
  };

  // --- Spotlight Calculation ---
  useEffect(() => {
    if (screen !== 'running') return;

    const currentStep = demoSteps[currentStepIndex];
    if (!currentStep) return;

    // Prevent scrolling and user interactions with other DOM elements
    const preventScroll = (e: Event) => e.preventDefault();
    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });
    document.body.style.overflow = 'hidden';

    // Keyboard navigation
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        if (currentStepIndex < demoSteps.length - 1) {
          setCurrentStepIndex(prev => prev + 1);
          playAudio(currentStepIndex + 1);
        } else {
          handleSkipDemo();
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentStepIndex > 0) {
          setCurrentStepIndex(prev => prev - 1);
          playAudio(currentStepIndex - 1);
        }
      } else if (e.key === 'Escape') {
        handleSkipDemo();
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        playAudio(currentStepIndex);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    const updateSpotlight = () => {
      const el = document.getElementById(currentStep.id);
      if (el) {
        // Scroll element into view smoothly before updating spotlight
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Use a short timeout to allow scrolling to finish/start before measuring
        setTimeout(() => {
          const rect = el.getBoundingClientRect();
          setSpotlightRect(rect);
        }, 400); // 400ms is usually enough for smooth scroll to settle
      } else {
        console.warn(`Demo element with id ${currentStep.id} not found.`);
        // Fallback to center screen if not found or wait?
        setSpotlightRect(null);
      }
    };

    updateSpotlight();
    
    // Also listen for resize to recalculate
    window.addEventListener('resize', updateSpotlight);
    return () => {
        window.removeEventListener('wheel', preventScroll);
        window.removeEventListener('touchmove', preventScroll);
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = '';
        window.removeEventListener('resize', updateSpotlight);
        window.speechSynthesis.cancel();
    };
  }, [screen, currentStepIndex, voices]);


  // --- Icons for Demo Mode ---
  const PlayIcon: React.FC<{className?: string}> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
       <path fillRule="evenodd" d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.348c1.295.712 1.295 2.573 0 3.285L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" clipRule="evenodd" />
    </svg>
  );

  const SpeakerIcon: React.FC<{className?: string, isPlaying: boolean}> = ({isPlaying, ...props}) => (
    <motion.svg 
      {...props as any}
      animate={{ scale: isPlaying ? [1, 1.2, 1] : 1 }}
      transition={{ repeat: isPlaying ? Infinity : 0, duration: 1 }}
      xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
    </motion.svg>
  );

  const CloseIcon: React.FC<{className?: string}> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );

  const CheckIcon: React.FC<{className?: string}> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
       <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
    </svg>
  );

  const ChevronLeftIcon: React.FC<{className?: string}> = (props) => (
     <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
       <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
     </svg>
   );

   const ChevronRightIcon: React.FC<{className?: string}> = (props) => (
     <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
       <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
     </svg>
   );


  // --- Sub-components ---
  const LanguageScreen = () => (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: "easeInOut" }}
      className="fixed inset-0 z-[9999] bg-gradient-to-br from-[#1b4332] to-[#081c15] flex flex-col items-center pt-8 px-6 font-['Plus_Jakarta_Sans'] overflow-y-auto"
    >
      {/* Watermark Illustration */}
      <div className="fixed inset-0 z-0 opacity-10 pointer-events-none mix-blend-overlay flex items-center justify-center">
         <img src="/modern_farmer_illustration.png" alt="" className="w-full h-full object-cover" />
      </div>

      <img src="/logos/Farmily.png" alt="Farmily" className="relative z-10 h-10 object-contain drop-shadow-md brightness-0 invert opacity-90 mb-6" />
      
      <div className="text-center mb-6 space-y-2 drop-shadow-md relative z-10">
        <h1 className="text-3xl text-white font-['Playfair_Display'] font-bold">Choose Your Language</h1>
        <h1 className="text-2xl text-white/90 font-serif">अपनी भाषा चुनें</h1>
        <h1 className="text-2xl text-white/90 font-serif">మీ భాష ఎంచుకోండి</h1>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 w-full max-w-4xl relative z-10 pb-8">
        {[
          { code: 'te-IN', native: 'తెలుగు', name: 'Telugu' },
          { code: 'hi-IN', native: 'हिंदी', name: 'Hindi' },
          { code: 'en-IN', native: 'English', name: 'English' },
          { code: 'mr-IN', native: 'मराठी', name: 'Marathi' },
          { code: 'ta-IN', native: 'தமிழ்', name: 'Tamil' },
          { code: 'kn-IN', native: 'ಕನ್ನಡ', name: 'Kannada' },
          { code: 'pa-IN', native: 'ਪੰਜਾਬੀ', name: 'Punjabi' },
          { code: 'gu-IN', native: 'ગુજરાતી', name: 'Gujarati' },
          { code: 'bn-IN', native: 'বাংলা', name: 'Bengali' },
          { code: 'or-IN', native: 'ଓଡ଼ିଆ', name: 'Odia' }
        ].map(lang => (
            <motion.button
              key={lang.code}
              whileTap={{ scale: 0.95 }}
              whileHover={{ backgroundColor: "rgba(255,255,255,0.15)" }}
              onClick={() => handleLanguageSelect(lang.code as LanguageCode)}
              className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-[20px] p-5 flex flex-col items-center justify-center transition-colors relative overflow-hidden"
            >
              {selectedLanguage === lang.code && (
                <motion.div layoutId="selectedLanguage" className="absolute inset-0 bg-white" />
              )}
              <span className={`relative z-10 text-2xl font-bold mb-1 ${selectedLanguage === lang.code ? 'text-[#1b4332]' : 'text-white'} ${lang.code !== 'en-IN' ? 'font-serif' : ''}`}>
                 {lang.native}
              </span>
              <span className={`relative z-10 text-xs font-medium ${selectedLanguage === lang.code ? 'text-[#1b4332]/70' : 'text-white/60'}`}>
                {lang.name}
              </span>
            </motion.button>
        ))}
      </div>

      <button onClick={() => handleLanguageSelect('en-IN')} className="mt-auto mb-12 text-sm text-white/50 hover:text-white/80 transition-colors">
        Continue in English
      </button>

    </motion.div>
  );

  const WelcomeScreen = () => {
     let welcomeHeading = "Welcome to Farmily";
     let welcomeBody = "This is your farming companion. We will show you everything in 2 minutes. You can skip at any time.";
     let startBtnLabel = "Start Demo";
     let skipBtnLabel = "Skip Demo";

     if (selectedLanguage === 'hi-IN') {
        welcomeHeading = "फ़ार्मली में आपका स्वागत है";
        welcomeBody = "यह आपका खेती का साथी है। हम आपको 2 मिनट में सब कुछ दिखाएंगे। आप किसी भी समय छोड़ सकते हैं।";
        startBtnLabel = "डेमो शुरू करें";
        skipBtnLabel = "डेमो छोड़ें";
     } else if (selectedLanguage === 'te-IN') {
        welcomeHeading = "ఫార్మిలీ కి స్వాగతం";
        welcomeBody = "ఇది తోడుగా ఉండే యాప్. 2 నిమిషాల్లో అన్నీ చూపిస్తాం. ఇష్టం లేకపోతే ఎప్పుడైనా ఆపేయొచ్చు.";
        startBtnLabel = "డెమో మొదలుపెట్టు";
        skipBtnLabel = "డెమో వదిలేయ్";
     }

     return (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }} transition={{ duration: 0.4, ease: "easeInOut" }}
          className="fixed inset-0 z-[9999] bg-[#fcfbf8] flex flex-col items-center justify-between py-12 px-6 font-['Plus_Jakarta_Sans']"
        >
           <div className="flex-1 flex flex-col items-center justify-center w-full max-w-sm">
             <div className="w-48 h-48 mb-8 relative rounded-full overflow-hidden shadow-2xl border-4 border-white bg-green-50">
               <img src="/modern_farmer_illustration.png" alt="Farmer" className="w-full h-full object-cover" />
             </div>
             
             <h1 className="text-3xl font-['Playfair_Display'] font-bold text-[#1b4332] text-center mb-4">{welcomeHeading}</h1>
             <p className="text-[#4A3728] text-center text-lg leading-relaxed">{welcomeBody}</p>
           </div>

           <div className="w-full max-w-xs flex flex-col gap-4">
              <motion.button 
                 whileTap={{ scale: 0.97 }}
                 onClick={handleStartDemo}
                 className="w-full py-4 bg-[#1b4332] text-white rounded-2xl font-bold text-lg shadow-lg shadow-green-900/20"
              >
                 {startBtnLabel}
              </motion.button>
              <button onClick={handleSkipDemo} className="w-full py-3 text-[#4A3728]/60 font-medium hover:text-[#4A3728]">
                 {skipBtnLabel}
              </button>
           </div>
        </motion.div>
     )
  }

  const RunningScreen = () => {
      const step = demoSteps[currentStepIndex];
      const totalSteps = demoSteps.length;
      if (!step || !spotlightRect) return null; // Wait for spotlight calculation

      // Pad the spotlight slightly
      const padding = 16;
      const spotX = Math.max(0, spotlightRect.left - padding);
      const spotY = Math.max(0, spotlightRect.top - padding);
      const spotW = spotlightRect.width + padding * 2;
      const spotH = spotlightRect.height + padding * 2;

      // Determine Tooltip Position (Desktop)
      const tooltipHeight = 280; // approximate
      const tooltipWidth = 320;

      let tooltipTop = 0;
      let tooltipLeft = spotX + (spotW / 2) - (tooltipWidth / 2); // Default horizontal center
      
      if (step.id === 'demo-step-10') {
         // Sell button: explicit user request to be above
         tooltipTop = spotY - tooltipHeight - 20;
      } else {
         // User requested to layer others over the highlight box to ensure visibility.
         tooltipTop = spotY + 40; 
      }

      // **CRITICAL FIX**: Strictly clamp to the browser window so it never goes off-screen!
      tooltipTop = Math.max(20, Math.min(tooltipTop, window.innerHeight - tooltipHeight - 20));
      tooltipLeft = Math.max(20, Math.min(tooltipLeft, window.innerWidth - tooltipWidth - 20));

      // Mobile check (basic)
      const isMobile = window.innerWidth < 768;

      let sectionNameText = step.sectionNameEn;
      let explanationText = step.explanationEn;

      if (selectedLanguage === 'hi-IN') {
          sectionNameText = step.sectionNameHi;
          explanationText = step.explanationHi;
      } else if (selectedLanguage === 'te-IN') {
          sectionNameText = step.sectionNameTe;
          explanationText = step.explanationTe;
      }

      return (
          <>
            {/* Progress Bar fixed top */}
            <div className="fixed top-0 left-0 w-full h-1 z-[10000]">
               <motion.div 
                 className="h-full bg-[#1b4332]"
                 initial={{ width: `${(currentStepIndex / totalSteps) * 100}%` }}
                 animate={{ width: `${((currentStepIndex + 1) / totalSteps) * 100}%` }}
                 transition={{ duration: 0.4, ease: "easeOut" }}
               />
            </div>
            
            {/* Global Skip Button */}
            <button 
               onClick={handleSkipDemo}
               className="fixed top-4 right-4 z-[10000] bg-black/40 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-black/60 transition-colors"
            >
               Skip Demo
            </button>

            {/* The Overlay & Spotlight Layer - SVG Mask approach for better performance and exact cutouts */}
            <div className="fixed inset-0 z-[9998] pointer-events-none">
              <svg className="absolute inset-0 w-full h-full">
                <defs>
                   <mask id="spotlight-mask">
                     {/* White fills the whole area making it opaque */}
                     <rect width="100%" height="100%" fill="white" />
                     {/* Black cuts out the spotlight area making it transparent */}
                     <motion.rect 
                        animate={{ x: spotX, y: spotY, width: spotW, height: spotH }}
                        transition={{ type: "spring", damping: 25, stiffness: 120 }}
                        rx="12" ry="12" fill="black" 
                     />
                   </mask>
                </defs>
                {/* The dimming backdrop */}
                <rect width="100%" height="100%" fill="rgba(0,0,0,0.65)" mask="url(#spotlight-mask)" pointerEvents="auto" />
              </svg>

              {/* Glowing Outline Layer overlaying the exact spot */}
              <motion.div 
                 className="absolute border-[3px] border-[#2E7D32] rounded-[12px] shadow-[0_0_20px_rgba(46,125,50,0.4)]"
                 animate={{ x: spotX, y: spotY, width: spotW, height: spotH }}
                 transition={{ type: "spring", damping: 25, stiffness: 120 }}
              >
                  {/* Pulsing glow loop */}
                  <motion.div 
                    className="absolute -inset-[3px] border-[3px] border-[#2E7D32] rounded-[12px] pointer-events-none"
                    animate={{ opacity: [0.3, 0.8, 0.3] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  />
              </motion.div>
            </div>

            {/* The Tooltip Card Component */}
            <motion.div
               key={`tooltip-${currentStepIndex}`}
               initial={isMobile ? { y: 100, opacity: 0 } : { y: 20, opacity: 0 }}
               animate={{ y: 0, opacity: 1 }}
               exit={isMobile ? { y: 100, opacity: 0 } : { y: -20, opacity: 0 }}
               transition={{ duration: 0.3, ease: "easeOut" }}
               style={isMobile ? {} : { top: tooltipTop, left: tooltipLeft }}
               className={`z-[9999] bg-[#fcfbf8] border-l-4 border-[#2E7D32] shadow-xl font-['Plus_Jakarta_Sans'] pointer-events-auto
                  ${isMobile 
                     ? 'fixed bottom-0 left-0 right-0 rounded-t-[20px] pb-safe' 
                     : 'fixed w-[320px] rounded-[16px]'
                  }
               `}
            >
               {isMobile && (
                  <div className="w-full flex justify-center pt-3 pb-1">
                     <div className="w-12 h-1.5 bg-gray-300 rounded-full" />
                  </div>
               )}
               
               <div className="p-5 flex flex-col gap-3">
                  <span className="text-xs font-bold text-[#2E7D32] uppercase tracking-wider">
                     Step {currentStepIndex + 1} of {totalSteps}
                  </span>
                  
                  <h2 className={`font-bold text-[#1b4332] leading-tight ${selectedLanguage === 'en-IN' ? "font-['Playfair_Display'] text-xl" : "font-serif text-[1.3rem]"}`}>
                     {sectionNameText}
                  </h2>
                  
                  <p className="text-[#4A3728] text-sm leading-relaxed">
                     {explanationText}
                  </p>

                  <div className="flex items-center gap-3">
                     <button 
                        onClick={toggleAudio}
                        className={`p-2 rounded-full transition-colors ${isAudioEnabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                     >
                        <SpeakerIcon className="w-5 h-5" isPlaying={isAudioPlaying && isAudioEnabled} />
                     </button>
                     <span className="text-xs text-gray-500 font-medium">
                        {isAudioEnabled ? (isAudioPlaying ? 'Playing narration...' : 'Narration active') : 'Narration paused'}
                     </span>
                  </div>

                  {/* Navigation row */}
                  <div className={`flex items-center justify-between mt-2 pt-4 border-t border-gray-100 ${isMobile ? 'gap-2' : ''}`}>
                     <button
                        onClick={() => {
                           if (currentStepIndex > 0) {
                               setCurrentStepIndex(currentStepIndex - 1);
                               playAudio(currentStepIndex - 1);
                           }
                        }}
                        disabled={currentStepIndex === 0}
                        className={`flex items-center justify-center p-3 rounded-xl transition-colors ${currentStepIndex === 0 ? 'bg-gray-100 text-gray-300' : 'bg-[#E8F5E9] text-[#2E7D32] hover:bg-green-100'} ${isMobile ? 'flex-1 h-14' : ''}`}
                     >
                        <ChevronLeftIcon className="w-6 h-6" />
                     </button>
                     
                     {!isMobile && (
                        <span className="text-sm font-bold text-gray-500">
                           {currentStepIndex + 1} / {totalSteps}
                        </span>
                     )}

                     <button
                        onClick={() => {
                           if (currentStepIndex < totalSteps - 1) {
                               setCurrentStepIndex(currentStepIndex + 1);
                               playAudio(currentStepIndex + 1);
                           } else {
                               handleSkipDemo(); // Finish
                           }
                        }}
                        className={`flex items-center justify-center p-3 rounded-xl transition-colors bg-[#2E7D32] text-white hover:bg-[#1B5E20] shadow-md ${isMobile ? 'flex-1 h-14' : ''}`}
                     >
                        {currentStepIndex < totalSteps - 1 ? <ChevronRightIcon className="w-6 h-6" /> : <CheckIcon className="w-6 h-6" />}
                     </button>
                  </div>
               </div>
            </motion.div>
          </>
      )
  };

  const CompletionScreen = () => {
     let cMessage = "That is Farmily. Everything you just saw works in your language, for free. Register now and get your crop's price, weather alert, and farming advice every day.";
     let registerLabel = "Register Now";
     let exploreLabel = "Explore on Your Own";

     if (selectedLanguage === 'hi-IN') {
        cMessage = "यह फ़ार्मली है। जो कुछ भी आपने अभी देखा वह आपकी भाषा में मुफ़्त में काम करता है। अभी पंजीकरण करें और अपनी फसल की कीमत, मौसम की चेतावनी और खेती की सलाह हर दिन प्राप्त करें।";
        registerLabel = "अभी पंजीकरण करें";
        exploreLabel = "स्वयं अन्वेषण करें";
     } else if (selectedLanguage === 'te-IN') {
        cMessage = "ఇదీ ఫార్మిలీ. మీరు చూసినదంతా మీ భాషలోనే ఉచితంగా పనిచేస్తుంది. ఇప్పుడే రిజిస్టర్ అవ్వండి, ప్రతిరోజు మీ పంట ధర, వాతావరణం, ఇంకెన్నో సూచనలు అందుకోండి.";
        registerLabel = "ఇప్పుడే రిజిస్టర్ చేసుకోండి";
        exploreLabel = "మీరే సొంతంగా చూడండి";
     }

     return (
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[9999] bg-[#fcfbf8] flex flex-col items-center justify-between py-12 px-6 font-['Plus_Jakarta_Sans']"
        >
           <div className="flex-1 flex flex-col items-center justify-center w-full max-w-sm text-center">
             <div className="w-56 h-56 flex items-center justify-center mb-8 relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-green-50">
               <img src="/modern_farmer_illustration.png" alt="Farmer" className="w-full h-full object-cover" />
             </div>
             
             <h1 className={`font-bold text-[#1b4332] mb-4 ${selectedLanguage === 'en-IN' ? "font-['Playfair_Display'] text-3xl" : "font-serif text-[1.8rem]"}`}>
                 Ready to grow?
             </h1>
             <p className="text-[#4A3728] text-lg leading-relaxed mb-8">{cMessage}</p>
           </div>

           <div className="w-full max-w-xs flex flex-col gap-4">
              <motion.button 
                 whileTap={{ scale: 0.97 }}
                 onClick={() => {
                     // In a real app we might route here, but per requirements closing is fine as we only have the component prop
                     handleCloseEntirely();
                     // Potentially we would want to signal that they want to register
                     document.dispatchEvent(new CustomEvent('farmily-demo-register-intent'));
                 }}
                 className="w-full py-4 bg-[#1b4332] text-white rounded-2xl font-bold text-lg shadow-lg shadow-green-900/20"
              >
                 {registerLabel}
              </motion.button>
              <button 
                 onClick={handleCloseEntirely} 
                 className="w-full py-3 text-[#4A3728] font-bold underline decoration-[#4A3728]/30 underline-offset-4 hover:decoration-[#4A3728] transition-colors"
              >
                 {exploreLabel}
              </button>
           </div>
        </motion.div>
     )
  }

  return ReactDOM.createPortal(
    <AnimatePresence mode="wait">
      {screen === 'language' && <LanguageScreen key="language" />}
      {screen === 'welcome' && <WelcomeScreen key="welcome" />}
      {screen === 'running' && <RunningScreen key="running" />}
      {screen === 'completion' && <CompletionScreen key="completion" />}
    </AnimatePresence>,
    document.body
  );
};
