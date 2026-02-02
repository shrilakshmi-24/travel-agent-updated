import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { Send, MapPin, Loader2, Plane, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const INITIAL_MESSAGE = `Namaste! I am your personal travel planner. Let's plan the perfect budget-friendly trip for you. To get started, I need a few details.

1. **What is your starting city?**`;

function App() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: INITIAL_MESSAGE }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Prepare history for backend
      // We send the current chat history including the new user message (conceptually)
      // But the API splits history and current message
      // So history = all previous messages.
      const history = messages;

      const response = await axios.post('http://localhost:5000/chat', {
        history: history,
        message: input
      });

      const aiMessage = { role: 'assistant', content: response.data.response };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error:", error);
      const errorMessage = { role: 'assistant', content: "Sorry, something went wrong. Please check if the server is running and your API key is valid." };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 text-white flex flex-col items-center p-4 sm:p-6 font-inter">

      {/* Header */}
      <header className="w-full max-w-4xl flex items-center justify-between mb-6 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-tr from-pink-500 to-violet-500 rounded-lg animate-pulse-slow shadow-lg">
            <Plane className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-300 to-violet-300">
              Agent Travel
            </h1>
            <p className="text-xs text-gray-300">Your AI Journey Planner</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMessages([{ role: 'assistant', content: INITIAL_MESSAGE }])}
            className="p-2 text-gray-400 hover:text-red-400 transition-colors rounded-full hover:bg-white/5"
            title="Clear Chat"
          >
            <Trash2 className="w-5 h-5" />
          </button>
          <div className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-medium border border-emerald-500/30">
            Online
          </div>
        </div>
      </header>

      {/* Chat Container */}
      <div className="flex-1 w-full max-w-4xl bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col relative">

        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 opacity-50"></div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
          <AnimatePresence>
            {messages.map((msg, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] px-5 py-3.5 rounded-2xl shadow-lg leading-relaxed ${msg.role === 'user'
                    ? 'bg-gradient-to-br from-violet-600 to-indigo-600 rounded-tr-none text-white'
                    : 'bg-white/10 border border-white/5 rounded-tl-none text-gray-100 backdrop-blur-sm'
                    }`}
                >
                  {msg.role === 'assistant' ? (
                    <ReactMarkdown
                      className="prose prose-invert prose-sm max-w-none"
                      components={{
                        p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed text-gray-200">{children}</p>,
                        ul: ({ children }) => <ul className="list-disc pl-4 mb-3 space-y-1 text-gray-300">{children}</ul>,
                        ol: ({ children }) => <ol className="list-decimal pl-4 mb-3 space-y-1 text-gray-300">{children}</ol>,
                        li: ({ children }) => <li className="mb-1">{children}</li>,
                        strong: ({ children }) => <strong className="font-semibold text-pink-300">{children}</strong>,
                        h3: ({ children }) => <h3 className="text-lg font-bold text-violet-300 mt-4 mb-2">{children}</h3>,
                        h1: ({ children }) => <h1 className="text-xl font-bold text-white mt-4 mb-2">{children}</h1>,
                        h2: ({ children }) => <h2 className="text-lg font-bold text-white mt-4 mb-2">{children}</h2>,
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  ) : (
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-white/10 px-4 py-3 rounded-2xl rounded-tl-none flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-pink-400" />
                <span className="text-sm text-gray-400">Planning your trip...</span>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-gray-900/80 border-t border-white/10 backdrop-blur-lg">
          <div className="relative flex items-center max-w-4xl mx-auto">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Type your answer..."
              className="w-full bg-gray-800/50 text-white placeholder-gray-400 border border-white/10 rounded-xl py-3.5 pl-5 pr-12 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all font-medium shadow-inner"
              disabled={isLoading}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || isLoading}
              className="absolute right-2 p-2 bg-gradient-to-r from-violet-600 to-pink-600 rounded-lg text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-violet-500/30"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <div className="text-center mt-2">
            <p className="text-[10px] text-gray-500 tracking-wider uppercase">AI Travel Planner • Powered by Groq</p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;
