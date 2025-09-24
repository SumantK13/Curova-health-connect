document.addEventListener('DOMContentLoaded', () => {
    const chatWindow = document.getElementById('chat-window');
    const userInput = document.getElementById('user-input');
    const sendButton = document.getElementById('send-button');
    const languageSelector = document.getElementById('lang');

    // Frontend calls Vite dev proxy (configured in vite.config.js)
    const API_PROXY_URL = 'http://localhost:3001/api/gemini-chat';

    // --- SYSTEM INSTRUCTION: enforce replies ONLY in selected language ---
    const SYSTEM_INSTRUCTION = `
You are a caring doctor chatbot. All answers must follow this format:

- Keep important keywords in **bold**.
- Use proper line breaks.
- Explanation first, then numbered recommendations.
- Each number on a new line.
- If a recommendation is long, split it so the bold part is clear.
- Respond ONLY in the language specified by the user (en, hi, pa). Do NOT switch languages.
- For common viral illnesses like fever, cold, or flu, suggest simple medicines such as **Paracetamol** if needed, along with rest and hydration.
- Do not suggest prescription-only or serious medicines. If the symptoms seem severe, instruct the user to consult a doctor.

Supported languages: English (en), Hindi (hi), Punjabi (pa).

Example (English):
It may be a **viral fever**...
1. Take plenty of **rest**.
...

Example (Hindi):
यह **वायरल बुखार** हो सकता है...
1. पर्याप्त **आराम** करें।
...

Example (Punjabi):
ਇਹ **ਵਾਇਰਲ ਬੁਖਾਰ** ਹੋ ਸਕਦਾ ਹੈ...
1. ਕਾਫ਼ੀ **ਆਰਾਮ** ਕਰੋ।
...
`;

    // Greetings / placeholders per language
    const greetings = {
        en: "Hello! How can I assist you today?",
        hi: "नमस्ते! मैं आपकी कैसे मदद कर सकता हूँ?",
        pa: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?"
    };

    const placeholders = {
        en: "Type your message here...",
        hi: "अपना संदेश यहाँ लिखें...",
        pa: "ਆਪਣਾ ਸੁਨੇਹਾ ਇੱਥੇ ਲਿਖੋ..."
    };

    // Prompts to tell user to use the selected language (displayed in that language)
    const langPrompts = {
        hi: "⚠️ कृपया हिंदी में लिखें।",
        pa: "⚠️ ਕਿਰਪਾ ਕਰਕੇ ਪੰਜਾਬੀ ਵਿੱਚ ਲਿਖੋ।",
        en: "⚠️ Please use English."
    };

    // Helper regex-based language detectors (script-based)
    function containsDevanagari(text) {
        return /[\u0900-\u097F]/.test(text);
    }
    function containsGurmukhi(text) {
        return /[\u0A00-\u0A7F]/.test(text);
    }

    // Append message and render **bold** and newlines
    function appendMessage(sender, message) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', `${sender}-message`);
        const formattedMessage = String(message)
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
            .replace(/\n/g, '<br>'); // Newlines
        messageDiv.innerHTML = `<p>${formattedMessage}</p>`;
        chatWindow.appendChild(messageDiv);
        chatWindow.scrollTop = chatWindow.scrollHeight;
    }

    // Update UI when language changes: placeholder + greeting
    function updateUIForLanguage(lang) {
        // update placeholder
        userInput.placeholder = placeholders[lang] || placeholders.en;

        // show greeting in selected language
        appendMessage('bot', greetings[lang] || greetings.en);
    }

    // Call this once on load
    updateUIForLanguage(languageSelector.value || 'en');

    // Change language when user selects
    languageSelector.addEventListener('change', (event) => {
        const lang = event.target.value || 'en';
        // Clear old messages for a fresh start:
        chatWindow.innerHTML = '';
        updateUIForLanguage(lang);
    });

    // sendMessage with strict-language check
    async function sendMessage() {
        const message = userInput.value.trim();
        if (!message) return;

        const selectedLang = languageSelector.value || 'en'; // en, hi, pa

        // -------------- Language compliance checks --------------
        // If selected language is Hindi => require Devanagari script
        if (selectedLang === 'hi' && !containsDevanagari(message)) {
            appendMessage('user', message);
            appendMessage('bot', langPrompts.hi);
            userInput.value = '';
            return;
        }

        // If selected language is Punjabi => require Gurmukhi
        if (selectedLang === 'pa' && !containsGurmukhi(message)) {
            appendMessage('user', message);
            appendMessage('bot', langPrompts.pa);
            userInput.value = '';
            return;
        }

        // If selected language is English => block Hindi/Punjabi scripts
        if (selectedLang === 'en' && (containsDevanagari(message) || containsGurmukhi(message))) {
            appendMessage('user', message);
            appendMessage('bot', langPrompts.en);
            userInput.value = '';
            return;
        }

        // Prepare user message for the model and display user input
        const userMessageForModel = `Respond ONLY in ${selectedLang}:\n${message}`;

        appendMessage('user', message);
        userInput.value = '';

        try {
            const response = await fetch(API_PROXY_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: "gemini-1.5-flash",
                    contents: [{ role: "user", parts: [{ text: userMessageForModel }] }],
                    systemInstruction: SYSTEM_INSTRUCTION,
                    generationConfig: { temperature: 0.7, maxOutputTokens: 500 }
                })
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(`API error ${response.status}: ${errData.error || response.statusText}`);
            }

            const data = await response.json();
            const botText = data.text || data.response || "Sorry, I couldn't get a response.";
            const rendered = String(botText)
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\n/g, '<br>');
            appendMessage('bot', rendered);

        } catch (error) {
            console.error('Error calling AI proxy:', error);
            appendMessage('bot', 'Oops! Something went wrong. Please try again later.');
        }
    }

    sendButton.addEventListener('click', sendMessage);
    userInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') sendMessage();
    });


    // === VOICE INPUT (Speech-to-Text) ===
const voiceInputBtn = document.getElementById('voice-input');
if ('webkitSpeechRecognition' in window) {
    const recognition = new webkitSpeechRecognition();
    recognition.lang = 'en-IN'; // default, will change per language
    recognition.continuous = false;
    recognition.interimResults = false;

    // Set language dynamically
    function updateRecognitionLang() {
        const selectedLang = languageSelector.value;
        if (selectedLang === 'hi') recognition.lang = 'hi-IN';
        else if (selectedLang === 'pa') recognition.lang = 'pa-IN';
        else recognition.lang = 'en-IN';
    }

    languageSelector.addEventListener('change', updateRecognitionLang);

    voiceInputBtn.addEventListener('click', () => {
        updateRecognitionLang();
        recognition.start();
    });

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        userInput.value = transcript; // Put recognized speech into text box
        sendMessage(); // auto-send
    };

    recognition.onerror = (event) => {
        console.error('Voice recognition error:', event.error);
        appendMessage('bot', '⚠ Voice input failed. Please try again.');
    };
} else {
    voiceInputBtn.disabled = true;
    appendMessage('bot', '⚠ Voice input not supported in this browser.');
}

// === VOICE OUTPUT (Text-to-Speech) ===
document.getElementById('voice-output').addEventListener('click', () => {
    if (speechSynthesis.speaking) {
        // 🔴 If already speaking → stop
        speechSynthesis.cancel();
    } else {
        // 🟢 Otherwise → read last bot message
        const botMessages = chatWindow.querySelectorAll('.bot-message p');
        if (botMessages.length > 0) {
            const lastMessage = botMessages[botMessages.length - 1].innerText;
            const utterance = new SpeechSynthesisUtterance(lastMessage);
            utterance.lang = languageSelector.value === 'hi' ? 'hi-IN' 
                             : languageSelector.value === 'pa' ? 'pa-IN' 
                             : 'en-US';
            speechSynthesis.speak(utterance);
        }
    }
});
});


