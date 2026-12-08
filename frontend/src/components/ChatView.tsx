'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, UserProfile } from '../lib/types';
import { askAssistant } from '../lib/api';
import { getText } from '../lib/translations';
import { sanitizeExternalUrl } from '../lib/schemeLinks';
import { Send, Mic, MicOff, Volume2, Bot, User, Sparkles, ExternalLink } from 'lucide-react';

interface ChatViewProps {
  currentLang: string;
  userProfile?: UserProfile;
}

export const ChatView: React.FC<ChatViewProps> = ({ currentLang, userProfile }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: currentLang === 'Gujarati'
        ? "🌾 **નમસ્તે ખેડૂત મિત્ર!** હું તમારો AI કૃષિ સાથી છું. સરકારી યોજનાઓ, સબસિડી, પાક વીમા અથવા અરજી કરવાની પ્રક્રિયા વિશે કોઈ પણ પ્રશ્ન પૂછો."
        : currentLang === 'Hindi'
        ? "🌾 **नमस्ते किसान भाई!** मैं आपका AI कृषि साथी हूँ। सरकारी योजनाओं, सब्सिडी, फसल बीमा या आवेदन की प्रक्रिया के बारे में कोई भी प्रश्न पूछें।"
        : "🌾 **Hello Farmer Friend!** I am your AI Krishi Sathi. Ask me anything about government schemes, subsidies, crop insurance, or application procedures.",
      timestamp: 'Just now'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (textToSend?: string) => {
    const q = (textToSend || inputText).trim();
    if (!q || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await askAssistant(q, currentLang);
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: response.answer,
        language: response.language,
        primary_scheme: response.primary_scheme,
        retrieved_schemes: response.retrieved_schemes,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text:
            currentLang === 'Gujarati'
              ? 'માફ કરશો, અત્યારે જવાબ મેળવવામાં ટેકનિકલ ખામી આવી છે. કૃપા કરીને થોડીવાર પછી ફરી પ્રયાસ કરો અથવા 1800-180-1551 પર કૉલ કરો.'
              : 'Unable to fetch a response right now. Please try again in a moment or call the Kisan Helpline at 1800-180-1551.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Speech Recognition (Web Speech API)
  const toggleSpeechRecognition = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert("Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRec();
    recognition.continuous = false;
    recognition.interimResults = false;

    const langCodeMap: Record<string, string> = {
      Gujarati: 'gu-IN',
      Hindi: 'hi-IN',
      Marathi: 'mr-IN',
      Punjabi: 'pa-IN',
      Bengali: 'bn-IN',
      Telugu: 'te-IN',
      Tamil: 'ta-IN',
      Kannada: 'kn-IN',
      Malayalam: 'ml-IN',
      Odia: 'or-IN',
    };
    recognition.lang = langCodeMap[currentLang] || 'en-IN';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputText(transcript);
      setIsListening(false);
      handleSend(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  // Speech Synthesizer (Text-to-Speech)
  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      // Clean markdown tags for natural speech
      const cleaned = text.replace(/[*_#~`\[\]\(\)]/g, '').replace(/https?:\/\/\S+/g, '');
      const utterance = new SpeechSynthesisUtterance(cleaned);
      const langCodeMap: Record<string, string> = {
        Gujarati: 'gu-IN',
        Hindi: 'hi-IN',
        Marathi: 'mr-IN',
        Punjabi: 'pa-IN',
        Bengali: 'bn-IN',
        Telugu: 'te-IN',
        Tamil: 'ta-IN',
        Kannada: 'kn-IN',
        Malayalam: 'ml-IN',
        Odia: 'or-IN',
      };
      utterance.lang = langCodeMap[currentLang] || 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  // Suggested Prompts
  const suggestedQueries = currentLang === 'Gujarati'
    ? [
        "i-Khedut પોર્ટલ પર ટ્રેક્ટર સહાય માટે અરજી કેવી રીતે કરવી?",
        "ગુજરાત કાંટાળી તારની વાડ અને દેશી ગાય સહાય યોજના",
        "પીએમ કિસાન યોજના હેઠળ કેટલા રૂપિયા મળે છે?",
        "સોલાર પંપ યોજના (PM-KUSUM) માટે કોણ પાત્ર છે?",
        "કિસાન ક્રેડિટ કાર્ડ (KCC) ના વ્યાજ દર કેટલા છે?"
      ]
    : currentLang === 'Hindi'
    ? [
        "गुजरात i-Khedut पोर्टल पर ट्रैक्टर सब्सिडी आवेदन कैसे करें?",
        "ट्रैक्टर सब्सिडी योजना के लिए क्या पात्रता है?",
        "प्रधानमंत्री किसान सम्मान निधि में कितने पैसे मिलते हैं?",
        "सोलर पंप योजना (PM-KUSUM) की जानकारी दीजिए",
        "किसान क्रेडिट कार्ड (KCC) कैसे बनवाएं?"
      ]
    : currentLang === 'Marathi'
    ? [
        "महाडीबीटी पोर्टलवर ट्रॅक्टर आणि ठिबक सिंचन सबसिडीसाठी अर्ज कसा करावा?",
        "पीएम किसान योजनेअंतर्गत वार्षिक किती रुपये मिळतात?",
        "सोलर पंप योजना (PM-KUSUM) साठी कोण पात्र आहे?",
        "किसान क्रेडिट कार्ड (KCC) चे व्याजदर किती आहेत?",
        "पीक विमा योजना (PMFBY) साठी कोणती कागदपत्रे लागतात?"
      ]
    : [
        "How to apply for tractor and wire fencing subsidy on i-Khedut Gujarat?",
        "How much subsidy is provided for tractor purchase?",
        "How much financial support is given under PM-KISAN?",
        "Who is eligible for PM-KUSUM Solar Pump scheme?",
        "What are the benefits of Kisan Credit Card (KCC)?"
      ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-agri-100 dark:border-slate-800 flex flex-col h-[calc(100vh-140px)] min-h-[480px] max-h-[720px] overflow-hidden transition-colors">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-slate-800 bg-gradient-to-r from-agri-50 to-emerald-50 dark:from-slate-900 dark:to-slate-900 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-agri-700 flex items-center justify-center text-white shadow-md">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center space-x-2">
              <span>{getText('chat_title', currentLang)}</span>
              <span className="px-2 py-0.5 text-[10px] bg-agri-200 dark:bg-emerald-950/80 text-agri-900 dark:text-emerald-300 rounded-full font-bold">
                RAG Gemini
              </span>
            </h2>
            <p className="text-xs text-gray-600 dark:text-slate-400">
              Grounded on 900+ official central & state agricultural guidelines
            </p>
          </div>
        </div>
      </div>

      {/* Suggested Quick Prompt Chips */}
      <div className="p-3 bg-gray-50/80 dark:bg-slate-900/60 border-b border-gray-100 dark:border-slate-800 flex items-center space-x-2 overflow-x-auto scrollbar-none">
        <span className="text-[11px] font-bold text-gray-500 dark:text-slate-400 whitespace-nowrap flex items-center space-x-1 pl-1">
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span>Suggestions:</span>
        </span>
        {suggestedQueries.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            className="text-xs bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 hover:text-agri-800 dark:hover:text-emerald-400 hover:border-agri-300 dark:hover:border-slate-600 px-3 py-1 rounded-full border border-gray-200 dark:border-slate-700 whitespace-nowrap shadow-sm transition font-medium"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages Scrollable Container */}
      <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start space-x-2.5 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs ${
                  isUser ? 'bg-agri-700' : 'bg-emerald-600'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? 'bg-agri-700 text-white rounded-tr-none shadow-sm'
                    : 'bg-gray-50 dark:bg-slate-800 text-gray-800 dark:text-slate-100 rounded-tl-none border border-gray-200/80 dark:border-slate-700 shadow-sm'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>

                {/* Primary Scheme Pill */}
                {msg.primary_scheme && (
                  <div className="mt-3 pt-2 border-t border-gray-200/60 dark:border-slate-700 flex items-center justify-between text-xs font-semibold text-agri-800 dark:text-emerald-400">
                    <span>Matched Scheme: {msg.primary_scheme}</span>
                    {msg.retrieved_schemes?.[0]?.application_link && (
                      <a
                        href={sanitizeExternalUrl(msg.retrieved_schemes[0].application_link)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-agri-600 dark:text-emerald-400 hover:text-agri-800 underline flex items-center space-x-1"
                      >
                        <span>Portal</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}

                {/* Bottom Row: Timestamp & TTS button */}
                <div className={`flex items-center justify-between mt-2 pt-1 text-[11px] ${isUser ? 'text-agri-200' : 'text-gray-400 dark:text-slate-400'}`}>
                  <span>{msg.timestamp}</span>
                  {!isUser && (
                    <button
                      onClick={() => speakText(msg.text)}
                      className="text-gray-500 hover:text-agri-700 dark:text-slate-400 dark:hover:text-emerald-400 p-1 rounded transition"
                      title="Listen audio"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-start space-x-2.5">
            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center flex-shrink-0 text-white">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-gray-50 dark:bg-slate-800 rounded-2xl rounded-tl-none border border-gray-200 dark:border-slate-700 px-4 py-3 text-xs text-gray-500 dark:text-slate-400 flex items-center space-x-2">
              <div className="w-4 h-4 border-2 border-agri-600 border-t-transparent rounded-full animate-spin"></div>
              <span>Grounding official schemes & synthesizing response...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box & Voice Button */}
      <div className="p-4 border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center space-x-2"
        >
          {/* Voice Dictation Button */}
          <button
            type="button"
            onClick={toggleSpeechRecognition}
            className={`p-3 rounded-xl transition ${
              isListening
                ? 'bg-red-500 text-white animate-pulse shadow-md'
                : 'bg-gray-100 dark:bg-slate-800 hover:bg-agri-50 dark:hover:bg-slate-700 text-gray-600 dark:text-slate-300'
            }`}
            title="Speech-to-Text Voice Dictation"
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Text Input Field */}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={getText('chat_placeholder', currentLang)}
            disabled={isLoading}
            className="flex-1 bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-agri-500 focus:outline-none transition"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="px-5 py-3 bg-agri-600 hover:bg-agri-700 text-white font-bold rounded-xl shadow-md shadow-agri-600/20 disabled:opacity-40 transition flex items-center space-x-1"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{getText('chat_send', currentLang)}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

