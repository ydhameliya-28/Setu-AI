'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, UserProfile } from '../lib/types';
import { askAssistant } from '../lib/api';
import { getText, getSpeechLocale } from '../lib/translations';
import { getStatePortalInfo } from '../lib/regionalLocation';
import { sanitizeExternalUrl } from '../lib/schemeLinks';
import { Send, Mic, Square, Volume2, Bot, User, Sparkles, ExternalLink, X, AlertCircle } from 'lucide-react';

interface ChatViewProps {
  currentLang: string;
  userProfile?: UserProfile;
  selectedState?: string;
  selectedDistrict?: string;
}

function renderFormattedLine(line: string, lineIdx: number): React.ReactNode {
  const tokens = line.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)]+\))/g);
  return (
    <React.Fragment key={lineIdx}>
      {tokens.map((tok, i) => {
        if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
          return <strong key={i} className="font-bold text-slate-950 dark:text-white">{tok.slice(2, -2)}</strong>;
        }
        const linkMatch = tok.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
        if (linkMatch) {
          return (
            <a
              key={i}
              href={sanitizeExternalUrl(linkMatch[2])}
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-emerald-700 dark:text-emerald-300 hover:text-emerald-900"
            >
              {linkMatch[1]}
            </a>
          );
        }
        return <React.Fragment key={i}>{tok}</React.Fragment>;
      })}
    </React.Fragment>
  );
}

function renderFormattedMessage(text: string): React.ReactNode {
  const lines = (text || '').split('\n');
  return lines.map((line, idx) => (
    <React.Fragment key={idx}>
      {renderFormattedLine(line, idx)}
      {idx < lines.length - 1 && <br />}
    </React.Fragment>
  ));
}

function joinTranscriptParts(...parts: string[]): string {
  return parts
    .map((p) => (p || '').trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const ChatView: React.FC<ChatViewProps> = ({
  currentLang,
  userProfile,
  selectedState,
  selectedDistrict,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'assistant',
      text: getText('chat_welcome_msg', currentLang),
      timestamp: 'Just now'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [hasVoiceDraft, setHasVoiceDraft] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const manualStopRef = useRef<boolean>(false);
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const preRecordDraftRef = useRef<string>('');
  const committedDraftRef = useRef<string>('');
  const instanceFinalRef = useRef<string>('');
  const interimRef = useRef<string>('');
  const totalFinalCountRef = useRef<number>(0);
  const skippedFinalCountRef = useRef<number>(0);
  const activeLangRef = useRef<string>(currentLang);

  useEffect(() => {
    activeLangRef.current = currentLang;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === 'welcome' ? { ...m, text: getText('chat_welcome_msg', currentLang) } : m
      )
    );
  }, [currentLang]);

  const clearRestartTimer = () => {
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  };

  const stopVoiceCapture = (options: { discard?: boolean; focusInput?: boolean } = {}) => {
    const { discard = false, focusInput = false } = options;
    manualStopRef.current = true;
    clearRestartTimer();

    if (recognitionRef.current) {
      try {
        if (discard) {
          recognitionRef.current.abort();
        } else {
          recognitionRef.current.stop();
        }
      } catch {
        // ignore stop/abort error on already ended instance
      }
      recognitionRef.current = null;
    }

    if (discard) {
      const restored = preRecordDraftRef.current;
      committedDraftRef.current = restored;
      instanceFinalRef.current = '';
      interimRef.current = '';
      setInputText(restored);
      setInterimText('');
      setHasVoiceDraft(false);
    } else {
      const merged = joinTranscriptParts(
        committedDraftRef.current,
        instanceFinalRef.current,
        interimRef.current
      );
      committedDraftRef.current = merged;
      instanceFinalRef.current = '';
      interimRef.current = '';
      setInputText(merged);
      setInterimText('');
      if (merged.trim()) {
        setHasVoiceDraft(true);
      }
    }

    setIsListening(false);
    if (focusInput) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  };

  // Stop active voice session if language switches mid-dictation or component unmounts
  useEffect(() => {
    if (isListening) {
      stopVoiceCapture({ discard: false, focusInput: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLang]);

  useEffect(() => {
    return () => {
      manualStopRef.current = true;
      clearRestartTimer();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore cleanup error
        }
        recognitionRef.current = null;
      }
    };
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (textToSend?: string) => {
    const isDirectExplicitSend = textToSend === undefined;
    let finalQuery = (textToSend ?? inputText).trim();

    if (isListening) {
      if (isDirectExplicitSend) {
        // Explicit Send tap while still listening: stop mic first and commit any trailing interim speech
        const combined = joinTranscriptParts(
          committedDraftRef.current,
          instanceFinalRef.current,
          interimRef.current
        );
        stopVoiceCapture({ discard: false, focusInput: false });
        finalQuery = combined.trim();
      } else {
        // Clicking a suggested prompt chip mid-recording stops the active mic cleanly so onresult doesn't clobber state
        stopVoiceCapture({ discard: true, focusInput: false });
      }
    }

    if (!finalQuery || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: finalQuery,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setInterimText('');
    setHasVoiceDraft(false);
    setVoiceError(null);
    committedDraftRef.current = '';
    preRecordDraftRef.current = '';
    instanceFinalRef.current = '';
    interimRef.current = '';
    setIsLoading(true);

    try {
      const response = await askAssistant(
        finalQuery,
        currentLang,
        userProfile?.state || selectedState,
        userProfile?.district || selectedDistrict
      );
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
          text: getText('chat_err_msg', currentLang),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Manual Speech Recognition (continuous draft capture, never auto-sends)
  const startRecognitionInstance = () => {
    if (manualStopRef.current) return;
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;

    const recognition = new SpeechRec();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.lang = getSpeechLocale(activeLangRef.current);
    totalFinalCountRef.current = 0;
    skippedFinalCountRef.current = 0;

    recognition.onstart = () => {
      if (manualStopRef.current || recognitionRef.current !== recognition) return;
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      if (manualStopRef.current || recognitionRef.current !== recognition) return;
      let segmentFinal = '';
      let segmentInterim = '';
      let finalCount = 0;
      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        const txt = (res?.[0]?.transcript || '').trim();
        if (res.isFinal) {
          if (txt && finalCount >= skippedFinalCountRef.current) {
            segmentFinal = joinTranscriptParts(segmentFinal, txt);
          }
          finalCount += 1;
        } else if (txt) {
          segmentInterim = joinTranscriptParts(segmentInterim, txt);
        }
      }
      totalFinalCountRef.current = finalCount;
      instanceFinalRef.current = segmentFinal;
      interimRef.current = segmentInterim;

      const accumulatedDraft = joinTranscriptParts(committedDraftRef.current, segmentFinal);
      setInputText(accumulatedDraft);
      setInterimText(segmentInterim);
    };

    recognition.onerror = (event: any) => {
      if (manualStopRef.current || recognitionRef.current !== recognition) return;
      const code = event?.error || '';
      if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') {
        manualStopRef.current = true;
        clearRestartTimer();
        recognitionRef.current = null;
        setVoiceError(getText('chat_voice_denied', activeLangRef.current));
        setIsListening(false);
      }
      // Transient 'no-speech' or 'network' pauses are handled by onend restart while !manualStopRef
    };

    recognition.onend = () => {
      if (manualStopRef.current || recognitionRef.current !== recognition) return;
      recognitionRef.current = null;
      // Commit whatever finished or remained in this browser recognition cycle before any restart
      const flushed = joinTranscriptParts(
        committedDraftRef.current,
        instanceFinalRef.current,
        interimRef.current
      );
      committedDraftRef.current = flushed;
      instanceFinalRef.current = '';
      interimRef.current = '';
      setInputText(flushed);
      setInterimText('');

      if (!manualStopRef.current) {
        clearRestartTimer();
        restartTimerRef.current = setTimeout(() => {
          if (!manualStopRef.current) {
            try {
              startRecognitionInstance();
            } catch {
              manualStopRef.current = true;
              setIsListening(false);
            }
          }
        }, 120);
      } else {
        setIsListening(false);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const toggleSpeechRecognition = () => {
    setVoiceError(null);
    if (typeof window === 'undefined' || !('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      setVoiceError(getText('chat_voice_unsupported', currentLang));
      return;
    }

    if (isListening) {
      stopVoiceCapture({ discard: false, focusInput: true });
      return;
    }

    // Begin manual continuous dictation from existing draft text
    preRecordDraftRef.current = inputText;
    committedDraftRef.current = inputText;
    instanceFinalRef.current = '';
    interimRef.current = '';
    setInterimText('');
    setHasVoiceDraft(false);
    manualStopRef.current = false;
    setIsListening(true);

    try {
      startRecognitionInstance();
    } catch {
      manualStopRef.current = true;
      setIsListening(false);
      setVoiceError(getText('chat_voice_denied', currentLang));
    }
  };

  // Speech Synthesizer (Text-to-Speech)
  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      // Clean markdown tags for natural speech
      const cleaned = text.replace(/[*_#~`\[\]\(\)]/g, '').replace(/https?:\/\/\S+/g, '');
      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.lang = getSpeechLocale(currentLang);
      window.speechSynthesis.speak(utterance);
    }
  };

  // Suggested Prompts (state-aware for prompt #1 + localized across all 11 languages)
  const activeState = userProfile?.state || selectedState || 'Gujarat';
  const activePortal = getStatePortalInfo(activeState);
  const stateAwareQ1 =
    activeState === 'Gujarat'
      ? getText('chat_q1', currentLang)
      : `How to apply for tractor, drip irrigation, and machinery subsidy on ${activePortal.shortLabel} (${activeState})?`;

  const suggestedQueries = [
    stateAwareQ1,
    getText('chat_q2', currentLang),
    getText('chat_q3', currentLang),
    getText('chat_q4', currentLang),
    getText('chat_q5', currentLang),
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
              {getText('chat_subtitle', currentLang)}
            </p>
          </div>
        </div>
      </div>

      {/* Suggested Quick Prompt Chips */}
      <div className="p-3 bg-gray-50/80 dark:bg-slate-900/60 border-b border-gray-100 dark:border-slate-800 flex items-center space-x-2 overflow-x-auto scrollbar-none">
        <span className="text-[11px] font-bold text-gray-500 dark:text-slate-400 whitespace-nowrap flex items-center space-x-1 pl-1">
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span>{getText('chat_suggestions_label', currentLang)}</span>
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
                <div className="break-words">{isUser ? msg.text : renderFormattedMessage(msg.text)}</div>

                {/* Primary Scheme Pill */}
                {msg.primary_scheme && (
                  <div className="mt-3 pt-2 border-t border-gray-200/60 dark:border-slate-700 flex items-center justify-between gap-2 text-xs font-semibold text-agri-800 dark:text-emerald-400">
                    <span>{getText('chat_matched_label', currentLang)} {msg.primary_scheme}</span>
                    {msg.retrieved_schemes?.[0]?.application_link && (
                      <a
                        href={sanitizeExternalUrl(msg.retrieved_schemes[0].application_link)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-agri-600 dark:text-emerald-400 hover:text-agri-800 underline flex items-center space-x-1 shrink-0"
                      >
                        <span>{getText('chat_portal_btn', currentLang)}</span>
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
              <span>{getText('chat_thinking', currentLang)}</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box & Manual Voice Dictation Controls */}
      <div className="p-3 sm:p-4 border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
        {voiceError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300"
          >
            <div className="flex items-center space-x-2 min-w-0">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{voiceError}</span>
            </div>
            <button
              type="button"
              onClick={() => setVoiceError(null)}
              aria-label="Dismiss voice notice"
              className="p-0.5 rounded hover:bg-rose-100 dark:hover:bg-rose-900/50 shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {isListening && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70">
            <div className="flex items-center space-x-2 min-w-0 flex-1">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-rose-800 dark:text-rose-200">
                  {getText('chat_voice_listening_hint', currentLang)}
                </p>
                {interimText && (
                  <p className="text-xs italic text-slate-600 dark:text-slate-300 truncate">
                    “{interimText}”
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2 shrink-0">
              <button
                type="button"
                onClick={() => stopVoiceCapture({ discard: true, focusInput: false })}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>{getText('chat_voice_discard', currentLang)}</span>
              </button>
              <button
                type="button"
                onClick={() => stopVoiceCapture({ discard: false, focusInput: true })}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center space-x-1.5 shadow-sm transition cursor-pointer"
              >
                <Square className="w-3 h-3 fill-current" />
                <span>{getText('chat_voice_stop', currentLang)}</span>
              </button>
            </div>
          </div>
        )}

        {!isListening && hasVoiceDraft && inputText.trim() && (
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs text-emerald-800 dark:text-emerald-300">
            <span>{getText('chat_voice_ready_hint', currentLang)}</span>
            <button
              type="button"
              onClick={() => {
                setInputText('');
                setHasVoiceDraft(false);
                committedDraftRef.current = '';
                preRecordDraftRef.current = '';
                inputRef.current?.focus();
              }}
              className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer shrink-0"
            >
              {getText('chat_clear_draft', currentLang)}
            </button>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-end space-x-2"
        >
          {/* Manual Voice Dictation Toggle Button */}
          <button
            type="button"
            onClick={toggleSpeechRecognition}
            disabled={isLoading}
            aria-label={isListening ? getText('chat_voice_stop', currentLang) : getText('chat_voice_start', currentLang)}
            title={isListening ? getText('chat_voice_stop', currentLang) : getText('chat_voice_start', currentLang)}
            className={`p-3 rounded-xl transition shrink-0 cursor-pointer disabled:opacity-40 ${
              isListening
                ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse shadow-md shadow-rose-500/30'
                : 'bg-gray-100 dark:bg-slate-800 hover:bg-agri-50 dark:hover:bg-slate-700 text-gray-600 dark:text-slate-300'
            }`}
          >
            {isListening ? <Square className="w-5 h-5 fill-current" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Editable Draft Textarea (never auto-submitted; user reviews & taps Send) */}
          <div className="relative flex-1 min-w-0">
            <textarea
              ref={inputRef}
              rows={Math.min(4, Math.max(1, inputText.split('\n').length))}
              value={inputText}
              onChange={(e) => {
                const next = e.target.value;
                setInputText(next);
                committedDraftRef.current = next;
                instanceFinalRef.current = '';
                skippedFinalCountRef.current = totalFinalCountRef.current;
                if (!next.trim()) {
                  setHasVoiceDraft(false);
                }
              }}
              placeholder={getText('chat_placeholder', currentLang)}
              disabled={isLoading}
              className="w-full resize-none bg-gray-50 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 rounded-xl px-4 py-2.5 pr-9 text-sm leading-relaxed focus:ring-2 focus:ring-agri-500 focus:outline-none transition max-h-32 overflow-y-auto"
            />
            {inputText && !isLoading && (
              <button
                type="button"
                onClick={() => {
                  if (isListening) {
                    stopVoiceCapture({ discard: true, focusInput: true });
                  } else {
                    setInputText('');
                    setHasVoiceDraft(false);
                    committedDraftRef.current = '';
                    inputRef.current?.focus();
                  }
                }}
                aria-label={getText('chat_clear_draft', currentLang)}
                title={getText('chat_clear_draft', currentLang)}
                className="absolute right-2.5 top-2.5 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Explicit Send Button */}
          <button
            type="submit"
            disabled={(!inputText.trim() && !interimText.trim()) || isLoading}
            className="px-4 sm:px-5 py-3 bg-agri-600 hover:bg-agri-700 text-white font-bold rounded-xl shadow-md shadow-agri-600/20 disabled:opacity-40 transition flex items-center space-x-1.5 shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{getText('chat_send', currentLang)}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

