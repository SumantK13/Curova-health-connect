import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import cors from 'cors'; // Required for cross-origin requests from your frontend
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Try loading .env from multiple likely locations
const candidateEnvPaths = [
    path.join(__dirname, '.env'),
    path.join(process.cwd(), '.env'),
    path.join(__dirname, '..', '.env'),
    path.join(__dirname, '..', '..', '.env')
];

let loadedEnvPath = null;
for (const envPath of candidateEnvPaths) {
    const result = dotenv.config({ path: envPath });
    if (result.parsed) {
        loadedEnvPath = envPath;
        break;
    }
}

console.log('dotenv: searched', candidateEnvPaths);
console.log('dotenv: loaded from', loadedEnvPath || 'none');
console.log("DEBUG -> Loaded key:", process.env.GEMINI_API_KEY);

const API_KEY = process.env.GEMINI_API_KEY; 
if (!API_KEY) {
    console.error("GEMINI_API_KEY environment variable not set.");
    process.exit(1);
}
const app = express();
const port = process.env.PORT || 3000; // Or any other port
// Replace with your actual Google Gemini API Key




const genAI = new GoogleGenerativeAI(API_KEY);

app.use(cors()); // Enable CORS for your frontend
app.use(express.json()); // To parse JSON request bodies

// Serve static files from your frontend directory (optional, but good practice)
app.use(express.static(__dirname));
app.get('/', (_req, res) => {
    res.send('Telemedicine backend is running');
});


app.post('/api/gemini-chat', async (req, res) => {
    try {
        const { model, contents, systemInstruction, generationConfig } = req.body;
        const userMessage = contents?.[0]?.parts?.[0]?.text || "";

        // ✅ Simple keyword check (basic demo filter)
        const medicalKeywords = [
            "fever","cold","cough","pain","doctor","medicine","symptom","health",
            "injury","infection","headache","stomach","flu","disease","treatment",
            "hospital","sick","illness","injured","blood","pressure","diabetes"
        ];

        const isMedical = medicalKeywords.some(kw => userMessage.toLowerCase().includes(kw));

        if (!isMedical) {
            return res.json({ 
                text: "⚠ I am a medical assistant and can only answer health-related questions." 
            });
        }

        // ✅ Forward to Gemini only if medical
        const aiModel = genAI.getGenerativeModel({ model, systemInstruction });
        const result = await aiModel.generateContent({
            contents,
            generationConfig
        });

        const response = await result.response;
        const text = response.text();
        res.json({ text });

    } catch (error) {
        console.error('Error calling Gemini API:', error);
        res.status(500).json({ error: 'Failed to get response from AI', details: error.message });
    }
});




app.listen(port, () => {
    console.log(`Proxy server listening at http://localhost:${port}`);
    console.log('Ensure GEMINI_API_KEY environment variable is set.');
});