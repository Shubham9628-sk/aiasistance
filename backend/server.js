import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import Chat from './models/Chat.js';

dotenv.config({ path: new URL('./.env', import.meta.url) });

const app = express();
const PORT = process.env.PORT || 5000;
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ai-faq-assistant';
const googleApiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
const ai = googleApiKey ? new GoogleGenAI({ apiKey: googleApiKey }) : null;

app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST'],
  credentials: true
}));

app.use(express.json());

mongoose.connect(mongoUri)
  .then(() => console.log('🚀 Successfully connected to MongoDB.'))
  .catch((err) => console.warn('MongoDB connection warning:', err.message));

app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    let replyText = 'Sorry, I could not generate a response right now.';

    if (ai) {
      try {
        const aiResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: message,
        });
        replyText = aiResponse.text || replyText;
      } catch (aiError) {
        console.error('AI generation error:', aiError);
      }
    } else {
      replyText = `I received your message: ${message}`;
    }

    const newChat = {
      userMessage: message,
      aiResponse: replyText,
      timestamp: new Date()
    };

    if (mongoose.connection.readyState === 1) {
      const savedChat = new Chat(newChat);
      await savedChat.save();
      return res.json(savedChat);
    }

    return res.json(newChat);
  } catch (error) {
    console.error('Error in /api/chat:', error);
    res.status(200).json({ aiResponse: 'Sorry, I could not generate a response right now.' });
  }
});

app.get('/api/history', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json([]);
    }

    const history = await Chat.find().sort({ timestamp: 1 }).lean();
    return res.json(history);
  } catch (error) {
    console.error('Error in /api/history:', error);
    return res.json([]);
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});