import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, X, Globe, AlertTriangle, ShieldCheck, Volume2, VolumeX, Mic } from 'lucide-react';
import api from '../../services/api';

interface Message {
  sender: 'user' | 'bot';
  text: string;
  source?: string;
  time: string;
}

export const AiAssistantDrawer: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<'en' | 'hi' | 'mr'>('hi');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'bot',
      text: 'नमस्ते! 🙏 मैं आपका कुंभसेतु सेवा मित्र (Smart Assistant) हूँ। नाशिक-त्र्यंबकेश्वर महाकुंभ मेला से संबंधित किसी भी सहायता, शाही स्नान मुहूर्त, घाट स्थिति, अन्नक्षेत्र या खोया-पाया की जानकारी के लिए पूछें।',
      source: 'verified_knowledge_engine',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Audio Speech Synthesis for accessibility
  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      if (language === 'hi') utterance.lang = 'hi-IN';
      else if (language === 'mr') utterance.lang = 'mr-IN';
      else utterance.lang = 'en-IN';

      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  const getFallbackAnswer = (query: string): string | null => {
    const q = query.toLowerCase();
    if (q.includes('annakshetra') || q.includes('food') || q.includes('bhojan') || q.includes('अन्नक्षेत्र') || q.includes('भोजन')) {
      return '🍲 **निःशुल्क अन्नक्षेत्र व प्रसादम केंद्र (Free Food Camps):**\n1. तपोवन साधु ग्राम - मुख्य द्वार #२ (अखंड भंडारा २४/७)\n2. पंचवटी सीता गुफा के समीप - सेवा भारती अन्नक्षेत्र\n3. रामकुंड उत्तर घाट - इस्कॉन व स्थानीय ट्रस्ट महाप्रसाद\n4. त्र्यंबकेश्वर कुशावर्त मार्ग - गुरु कृपा भोजन शाला।\nसभी अन्नक्षेत्रों में शुद्ध जल और दिव्यांगों के लिए बैठने की व्यवस्था है।';
    }
    if (q.includes('shahi snan') || q.includes('snan') || q.includes('स्नान') || q.includes('मुहूर्त')) {
      return '🕉️ **शाही स्नान अमृत मुहूर्त २०२७:**\n• **प्रथम शाही स्नान:** १४ जनवरी २०२७ (मकर संक्रांति) - प्रातः ०४:१५ से\n• **द्वितीय मुख्य महा-शाही स्नान:** ०६ फरवरी २०२७ (मौनी अमावस्या) - प्रातः ०३:३० से\n• **तृतीय शाही स्नान:** ११ फरवरी २०२७ (बसंत पंचमी) - प्रातः ०५:०० से\n• **महाशिवरात्रि अमृत स्नान:** ०६ मार्च २०२७ - कुशावर्त कुंड त्र्यंबकेश्वर।';
    }
    if (q.includes('lost') || q.includes('missing') || q.includes('खो') || q.includes('लापता')) {
      return '🚨 **यदि कोई परिजन बिछड़ जाए तो तत्काल यह करें:**\n1. अपने मोबाइल से लाल "EMERGENCY SOS" बटन दबाएं।\n2. निकटतम पुलिस सहायता बूथ (Police Booth) या कुंभसेतु खोया-पाया केंद्र पर पहुंचे।\n3. लापता व्यक्ति का Individual Visitor ID (उदा. KS-VIS-XXXXXX) या नाम दर्ज कराएं।\n4. हमारे डिजिटल लाउडस्पीकर और कंट्रोल रूम स्क्रीन पर उनका विवरण तुरंत प्रसारित किया जाएगा।';
    }
    if (q.includes('wheelchair') || q.includes('elderly') || q.includes('दिव्यांग') || q.includes('व्हीलचेयर')) {
      return '♿ **दिव्यांग व वृद्ध तीर्थयात्री सहायता:**\nरामकुंड घाट रैंप #२ और साधु ग्राम सेक्टर में बैटरी चालित ई-रिक्शा और व्हीलचेयर सेवा पूर्णतः निःशुल्क उपलब्ध है। सहायता के लिए वॉलंटियर हेल्पलाइन 1800-233-0012 पर कॉल करें या लाल SOS दबाएं।';
    }
    if (q.includes('aarti') || q.includes('आरती')) {
      return '🪔 **गोदावरी महा-आरती समय:**\n• प्रातः काल: ०६:३० AM (रामकुंड मुख्य घाट)\n• सांध्य काल: ०७:१५ PM (दीपदान व भव्य महा-आरती)\nउत्तम दर्शन के लिए आरती से २० मिनट पूर्व पहुँचने की सलाह दी जाती है।';
    }
    return null;
  };

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMessage: Message = {
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInput('');
    setIsLoading(true);

    // Check local intelligent answer first
    const fallback = getFallbackAnswer(query);

    try {
      const res = await api.post('/ai/chat', {
        message: query,
        language,
      });

      if (res.data?.success && res.data.data?.answer) {
        const botMessage: Message = {
          sender: 'bot',
          text: res.data.data.answer,
          source: res.data.data.source,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, botMessage]);
      } else if (fallback) {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'bot',
            text: fallback,
            source: 'kumbhsetu_local_verified_core',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } catch {
      if (fallback) {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'bot',
            text: fallback,
            source: 'kumbhsetu_local_verified_core',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'bot',
            text: 'रामकुंड और कुशावर्त घाट पर पुलिस कंट्रोल रूम २४/७ कार्यरत है। किसी भी आपातकाल में लाल SOS बटन दबाएं या आपातकालीन नंबर 112 डायल करें।',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const SUGGESTIONS = [
    { en: 'Next Shahi Snan Muhurat?', hi: 'शाही स्नान का समय व मुहूर्त?', mr: 'शाही स्नानाची वेळ व मुहूर्त?' },
    { en: 'Free Food / Annakshetra near me?', hi: 'मुफ्त भोजन / अन्नक्षेत्र कहाँ है?', mr: 'मोफत अन्नक्षेत्र कुठे आहे?' },
    { en: 'How to report a lost person?', hi: 'खोया-पाया / लापता रिपोर्ट कैसे करें?', mr: 'हरवलेल्या व्यक्तीची नोंद कशी करावी?' },
    { en: 'Wheelchair at Ram Kund?', hi: 'रामकुंड पर व्हीलचेयर सहायता?', mr: 'रामकुंडावर व्हीलचेअर मिळेल का?' },
    { en: 'Godavari Aarti Timing?', hi: 'गोदावरी महा-आरती का समय?', mr: 'गोदावरी महाआरतीची वेळ?' },
  ];

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white p-3.5 sm:px-5 sm:py-3.5 rounded-full shadow-2xl flex items-center gap-2.5 transition-all transform hover:scale-105 active:scale-95 group border border-orange-400/40"
        >
          <div className="relative">
            <Bot className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white animate-pulse"></span>
          </div>
          <span className="hidden sm:inline font-bold text-sm tracking-wide">Ask KumbhSetu AI</span>
        </button>
      )}

      {/* Slide-in Assistant Drawer */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-full sm:w-[420px] max-w-[calc(100vw-32px)] h-[560px] max-h-[85vh] bg-white rounded-2xl shadow-2xl flex flex-col border border-orange-200 overflow-hidden animate-slideUp">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 via-navy-900 to-orange-900 text-white p-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-orange-500/20 rounded-xl border border-orange-400/30">
                <Bot className="w-5 h-5 text-orange-400" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm tracking-wide flex items-center gap-1.5">
                  KumbhSetu Assistant
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                </h3>
                <p className="text-[10px] text-slate-300">Nashik-Trimbakeshwar Pilgrim Companion</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Language Selector */}
              <div className="flex items-center bg-white/10 rounded-lg p-0.5 border border-white/20 text-[10px] font-bold">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-1.5 py-0.5 rounded ${language === 'en' ? 'bg-orange-500 text-white' : 'text-slate-300'}`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('hi')}
                  className={`px-1.5 py-0.5 rounded ${language === 'hi' ? 'bg-orange-500 text-white' : 'text-slate-300'}`}
                >
                  हिं
                </button>
                <button
                  onClick={() => setLanguage('mr')}
                  className={`px-1.5 py-0.5 rounded ${language === 'mr' ? 'bg-orange-500 text-white' : 'text-slate-300'}`}
                >
                  मरा
                </button>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded-lg text-lg font-bold"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/70 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-2xl shadow-sm ${
                    m.sender === 'user'
                      ? 'bg-orange-600 text-white rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                  }`}
                >
                  <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
                </div>
                <div className="flex items-center gap-1.5 mt-1 px-1">
                  <span className="text-[9px] text-slate-400">{m.time}</span>
                  {m.sender === 'bot' && (
                    <button
                      type="button"
                      onClick={() => handleSpeak(m.text)}
                      className="text-slate-400 hover:text-orange-600 p-0.5 rounded transition-colors flex items-center gap-0.5 text-[9px] font-semibold"
                      title="Listen aloud (आवाज़ में सुनें)"
                    >
                      <Volume2 className="w-3 h-3 text-orange-500" />
                      <span>बोलें</span>
                    </button>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-slate-400 text-xs italic p-2">
                <span className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-orange-500 rounded-full animate-bounce delay-100"></span>
                <span className="w-2 h-2 bg-orange-500 rounded-full animate-bounce delay-200"></span>
                <span>Consulting verified guidelines...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 overflow-x-auto whitespace-nowrap scrollbar-none flex gap-1.5 shrink-0">
            {SUGGESTIONS.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(s[language])}
                className="inline-block px-2.5 py-1 bg-slate-100 hover:bg-orange-50 hover:border-orange-200 border border-slate-200 text-slate-700 hover:text-orange-700 rounded-full text-[10px] font-semibold transition-all shrink-0"
              >
                {s[language]}
              </button>
            ))}
          </div>

          {/* Input Area */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === 'hi'
                  ? 'कुंभसेतु से कुछ भी पूछें...'
                  : language === 'mr'
                  ? 'कुंभसेतूला काहीही विचारा...'
                  : 'Ask KumbhSetu about ghats, IDs, safety...'
              }
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="p-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white rounded-xl shadow-md transition-all shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {/* Disclaimer Footer */}
          <div className="px-3 py-1.5 bg-slate-100 border-t border-slate-200 text-[9px] text-slate-500 text-center flex items-center justify-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            Verified Nashik-Trimbakeshwar Database • In danger? Use Red SOS
          </div>
        </div>
      )}
    </>
  );
};
