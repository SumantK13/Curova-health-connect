import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env file
dotenv.config({ path: path.join(__dirname, '.env') });

// Validate API key
const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
    console.error('❌ GEMINI_API_KEY is missing from .env file');
    process.exit(1);
}

const masked = `${'*'.repeat(Math.max(API_KEY.length - 4, 0))}${API_KEY.slice(-4)}`;
console.log('✅ GEMINI_API_KEY loaded:', masked);

const app = express();
const port = process.env.PORT || 3001;

// Initialize Google Generative AI
const genAI = new GoogleGenerativeAI(API_KEY);

app.use(cors());
app.use(express.json());

app.use(express.static(__dirname));
app.get('/', (_req, res) => {
    res.send('Telemedicine backend is running');
});

app.get('/health', (_req, res) => {
    res.json({ ok: true, keyPresent: Boolean(API_KEY) });
});

app.post('/api/gemini-chat', async (req, res) => {
    try {
        // Validate API key is available
        if (!API_KEY) {
            console.error('❌ Request rejected: GEMINI_API_KEY is missing');
            return res.status(503).json({ error: 'API key not configured on server' });
        }

        const { model, contents, systemInstruction, generationConfig } = req.body;
        
        // Validate required fields
        if (!contents || !Array.isArray(contents) || contents.length === 0) {
            return res.status(400).json({ error: 'Contents array is required' });
        }

        const effectiveModel = model || 'gemini-1.5-flash';
        
        console.log('🚀 Forwarding request to Gemini API:', {
            model: effectiveModel,
            contentsCount: contents.length,
            hasSystemInstruction: Boolean(systemInstruction)
        });

        // Initialize model with system instruction
        const modelConfig = { model: effectiveModel };
        if (systemInstruction) {
            modelConfig.systemInstruction = systemInstruction;
        }
        
        const aiModel = genAI.getGenerativeModel(modelConfig);
        
        // Generate content
        const result = await aiModel.generateContent({
            contents,
            generationConfig
        });

        const response = await result.response;
        const text = response.text();
        
        console.log('✅ Successfully received response from Gemini API');
        return res.json({ text });

    } catch (error) {
        console.error('❌ Error calling Gemini API:', error?.message || error);
        
        // Handle specific API errors
        if (error?.message?.includes('403')) {
            return res.status(403).json({ 
                error: 'API key invalid or quota exceeded', 
                details: error.message 
            });
        }
        
        return res.status(500).json({ 
            error: 'Failed to get response from AI', 
            details: error?.message || String(error) 
        });
    }
});

app.listen(port, () => {
    console.log(`Proxy server listening at http://localhost:${port}`);
    console.log('Ensure GEMINI_API_KEY is set in .env next to server.js.');
});