const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const { runChat } = require('./travelAgent');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Performance Middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"], // unsafe-inline needed for some React inline scripts
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'", "https://api.groq.com"], // Allow API calls
        },
    },
}));
app.use(compression());

// Rate Limiting
const limiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 20, // Limit each IP to 20 requests per windowMs
    message: { error: "Too many requests, please try again later." }
});
app.use('/chat', limiter);

app.use(cors());
app.use(bodyParser.json());

// Serve static files from the React app
app.use(express.static(path.join(__dirname, '../client/dist')));

app.get('/api/health', (req, res) => {
    res.send('Travel Agent Server is Running');
});

app.post('/chat', async (req, res) => {
    const { history, message } = req.body;

    // Convert simple { role, content } to Groq/OpenAI history format
    // Expected: { role: "user" | "assistant", content: "..." }
    let formattedHistory = history
        .filter(msg => !msg.content.includes("Sorry, something went wrong") && !msg.content.includes("I am having trouble connecting") && !msg.content.includes("Rate Limit"))
        .map(msg => ({
            role: msg.role === 'assistant' ? 'assistant' : 'user',
            content: msg.content
        }));

    try {
        const responseText = await runChat(formattedHistory, message);
        res.json({ response: responseText });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
