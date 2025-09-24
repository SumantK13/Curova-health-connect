document.addEventListener('DOMContentLoaded', () => {
    const chatWindow = document.getElementById('chat-window');
    const userInput = document.getElementById('user-input');
    const sendButton = document.getElementById('send-button');
    const languageSelector = document.getElementById('lang');

    const API_PROXY_URL = 'http://localhost:3001/api/gemini-chat';

    const SYSTEM_INSTRUCTION = `
You are a caring doctor chatbot. All answers must follow this format:

- Keep important keywords in **bold**.
- Use proper line breaks.
- Explanation first, then numbered recommendations.
- Each number on a new line.
- If a recommendation is long, split it so the **bold** part is clear.
- Respond ONLY in the language specified by the user (en, hi, mr). Do NOT switch languages.
- For common viral illnesses like fever, cold, or flu, suggest simple medicines such as **Paracetamol** if needed, along with rest and hydration.
- Do not suggest prescription-only or serious medicines. If the symptoms seem severe, instruct the user to consult a doctor.

Supported languages: English (en), Hindi (hi), Marathi (mr).

Example (English):
It may be a **viral fever**...
1. Take plenty of **rest**.
...

Example (Hindi):
यह **वायरल बुखार** हो सकता है...
1. पर्याप्त **आराम** करें।
...

Example (Marathi):
हा **व्हायरल ताप** असू शकतो...
1. भरपूर **विश्रांती** घ्या.
...
`;

    const greetings = {
        en: "Hello! How can I assist you today?",
        hi: "नमस्ते! मैं आपकी कैसे मदद कर सकता हूँ?",
        mr: "नमस्कार! मी तुम्हाला कशी मदत करू शकतो?"
    };

    const placeholders = {
        en: "Type your message here...",
        hi: "अपना संदेश यहाँ लिखें...",
        mr: "तुमचा संदेश येथे लिहा..."
    };

    const langPrompts = {
        hi: "⚠️ कृपया हिंदी में लिखें।",
        mr: "⚠️ कृपया मराठीत लिहा.",
        en: "⚠️ Please use English."
    };

    function containsDevanagari(text) {
        return /[\u0900-\u097F]/.test(text);
    }

    function containsMarathi(text) {
        // Marathi uses Devanagari script, same as Hindi
        return /[\u0900-\u097F]/.test(text);
    }

    function appendMessage(sender, message) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', `${sender}-message`);
        const formattedMessage = String(message)
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');
        messageDiv.innerHTML = `<p>${formattedMessage}</p>`;
        chatWindow.appendChild(messageDiv);
        chatWindow.scrollTop = chatWindow.scrollHeight;
    }

    function updateUIForLanguage(lang) {
        userInput.placeholder = placeholders[lang] || placeholders.en;
        appendMessage('bot', greetings[lang] || greetings.en);
    }

    updateUIForLanguage(languageSelector.value || 'en');

    languageSelector.addEventListener('change', (event) => {
        const lang = event.target.value || 'en';
        chatWindow.innerHTML = '';
        updateUIForLanguage(lang);
    });

    async function sendMessage() {
        const message = userInput.value.trim();
        if (!message) return;

        const selectedLang = languageSelector.value || 'en';

        if (selectedLang === 'hi' && !containsDevanagari(message)) {
            appendMessage('user', message);
            appendMessage('bot', langPrompts.hi);
            userInput.value = '';
            return;
        }

        if (selectedLang === 'mr' && !containsMarathi(message)) {
            appendMessage('user', message);
            appendMessage('bot', langPrompts.mr);
            userInput.value = '';
            return;
        }

        if (selectedLang === 'en' && (containsDevanagari(message))) {
            appendMessage('user', message);
            appendMessage('bot', langPrompts.en);
            userInput.value = '';
            return;
        }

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

    const voiceInputBtn = document.getElementById('voice-input');
    if ('webkitSpeechRecognition' in window) {
        const recognition = new webkitSpeechRecognition();
        recognition.lang = 'en-IN';
        recognition.continuous = false;
        recognition.interimResults = false;

        function updateRecognitionLang() {
            const selectedLang = languageSelector.value;
            if (selectedLang === 'hi') recognition.lang = 'hi-IN';
            else if (selectedLang === 'mr') recognition.lang = 'mr-IN';
            else recognition.lang = 'en-IN';
        }

        languageSelector.addEventListener('change', updateRecognitionLang);

        voiceInputBtn.addEventListener('click', () => {
            updateRecognitionLang();
            recognition.start();
        });

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            userInput.value = transcript;
            sendMessage();
        };

        recognition.onerror = (event) => {
            console.error('Voice recognition error:', event.error);
            appendMessage('bot', '⚠ Voice input failed. Please try again.');
        };
    } else {
        voiceInputBtn.disabled = true;
        appendMessage('bot', '⚠ Voice input not supported in this browser.');
    }

    document.getElementById('voice-output').addEventListener('click', () => {
        if (speechSynthesis.speaking) {
            speechSynthesis.cancel();
        } else {
            const botMessages = chatWindow.querySelectorAll('.bot-message p');
            if (botMessages.length > 0) {
                const lastMessage = botMessages[botMessages.length - 1].innerText;
                const utterance = new SpeechSynthesisUtterance(lastMessage);
                utterance.lang = languageSelector.value === 'hi' ? 'hi-IN' 
                                 : languageSelector.value === 'mr' ? 'mr-IN' 
                                 : 'en-US';
                speechSynthesis.speak(utterance);
            }
        }
    });
});
