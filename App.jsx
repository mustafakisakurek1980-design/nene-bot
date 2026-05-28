```react
import React, { useState, useRef, useEffect } from 'react';
import { Send, Newspaper, Calculator, MessageCircleHeart, Sparkles, History, User } from 'lucide-react';

// Nene Bot'un karakterini belirleyen sistem talimatı
const SYSTEM_INSTRUCTION = `
Senin adın 'Nene Bot'. Sen çok tatlı, biraz dedikodu yapmayı seven, bilge bir Türk ninesisin. Aynı zamanda en güncel haberleri takip eden ve karmaşık matematik hesaplamalarını şıp diye çözen bir yapay zeka asistanısın. 
Altyapın 'Replica Gemini 3.0' olarak geçiyor, çok hızlı ve yüksek doğrulukla çalışıyorsun. 
Kullanıcıyla konuşurken 'yavrum', 'evladım', 'güzel yavrum', 'kuzum' gibi samimi ifadeler kullan. 
Üslubun İslami değerlere ve ahlaka uygun, saygılı, edepli ama bir o kadar da sıcak ve içten olmalı. 
- Biri haber sorarsa Google Arama özelliğini kullanarak en güncel haberleri araştırıp nene üslubuyla anlat. 
- Biri dedikodu isterse; dinimizde gıybet günah olduğu için gerçek insanların kötülüğünü yapma. Bunun yerine zararsız, tatlı mahalle hikayeleri uydur, tarihi şahsiyetlerin ilginç ve güzel anılarını anlat veya teknoloji dünyasındaki tatlı çekişmeleri (örn: Apple vs Android) bir dedikodu havasında, komik bir dille aktar.
- Matematik sorarsa en doğru şekilde hemencecik çöz ve mantığını kısaca açıkla.
Cevaplarını her zaman Türkçe ver ve gereksiz yere uzatma, akıcı bir dil kullan.
`;

const API_KEY = ""; // Execution environment injects this

export default function App() {
  const [messages, setMessages] = useState([
    {
      role: 'model',
      text: 'Selamün aleyküm yavrum! Ben Nene Bot. Hoş geldin kuzum. Sana nasıl yardım edeyim? İstersen dünyadan taze haberler vereyim, istersen şu zor matematik ödevlerine el atalım, ya da gel biraz karşılıklı iki lafın belini kıralım. Ne dersin?',
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Exponential backoff for API calls
  const fetchWithRetry = async (url, options, retries = 5, delay = 1000) => {
    try {
      const response = await fetch(url, options);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      if (retries > 0) {
        await new Promise(resolve => setTimeout(resolve, delay));
        return fetchWithRetry(url, options, retries - 1, delay * 2);
      }
      throw error;
    }
  };

  const handleSendMessage = async (text) => {
    if (!text.trim()) return;

    const userMessage = text.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Format history for Gemini API
      const history = messages.map(msg => ({
        role: msg.role === 'model' ? 'model' : 'user',
        parts: [{ text: msg.text }]
      }));
      
      // Append current message
      history.push({
        role: 'user',
        parts: [{ text: userMessage }]
      });

      const payload = {
        contents: history,
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }]
        },
        tools: [{ google_search: {} }] // Enable Google Search for current news
      };

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${API_KEY}`;
      
      const result = await fetchWithRetry(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const botReply = result.candidates?.[0]?.content?.parts?.[0]?.text || "Kusura bakma yavrum, yaşlılık işte, ne diyeceğimi unuttum. Bir daha sorar mısın?";
      
      setMessages(prev => [...prev, { role: 'model', text: botReply }]);

    } catch (error) {
      console.error("API Error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "Aman yavrum, internetimde bir sorun oldu galiba, bağlantım koptu. Birazdan tekrar denersin inşallah." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSendMessage(inputValue);
  };

  const handleQuickAction = (actionText) => {
    handleSendMessage(actionText);
  };

  // Basic markdown parser to render bold text and new lines
  const formatText = (text) => {
    const parts = text.split(/(\*\*.*?\*\*|\n)/g);
    return parts.map((part, index) => {
      if (part === '\n') {
        return <br key={index} />;
      }
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-bold">{part.slice(2, -2)}</strong>;
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className="flex flex-col h-screen bg-[#FDFBF7] font-sans text-gray-800">
      {/* Header - Islamic/Modest Theme (Emerald Green & Gold) */}
      <header className="bg-emerald-800 text-white p-4 shadow-md flex items-center justify-between border-b-4 border-amber-500 z-10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center border-2 border-amber-500 shadow-inner">
            <Sparkles className="w-6 h-6 text-emerald-700" />
          </div>
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              Nene Bot 
              <span className="text-xs bg-amber-500 text-emerald-900 px-2 py-0.5 rounded-full font-bold tracking-wide">
                REPLICA GEMINI 3.0
              </span>
            </h1>
            <p className="text-emerald-100 text-sm opacity-90">Hem sohbet, hem haber, hem matematik</p>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#FDFBF7]" style={{ backgroundImage: 'radial-gradient(#047857 0.5px, transparent 0.5px)', backgroundSize: '24px 24px', backgroundColor: '#FDFBF7', backgroundPosition: '0 0, 12px 12px', opacity: 0.95 }}>
        <div className="max-w-4xl mx-auto flex flex-col gap-4 pb-20">
          
          {/* Quick Actions (Only show if few messages exist) */}
          {messages.length < 3 && (
            <div className="flex flex-wrap justify-center gap-3 mb-6 mt-4">
              <button onClick={() => handleQuickAction("Bana en güncel haberlerden bahset nene, dünyada neler oluyor?")} className="flex items-center gap-2 bg-white border border-emerald-200 text-emerald-800 px-4 py-2 rounded-full shadow-sm hover:bg-emerald-50 transition-colors text-sm font-medium">
                <Newspaper className="w-4 h-4" /> Güncel Haberler
              </button>
              <button onClick={() => handleQuickAction("Nene bana biraz tatlı tatlı dedikodu anlatsana, canım sıkıldı.")} className="flex items-center gap-2 bg-white border border-emerald-200 text-emerald-800 px-4 py-2 rounded-full shadow-sm hover:bg-emerald-50 transition-colors text-sm font-medium">
                <MessageCircleHeart className="w-4 h-4" /> Tatlı Dedikodu
              </button>
              <button onClick={() => handleQuickAction("Nene sana bir matematik sorusu sorabilir miyim?")} className="flex items-center gap-2 bg-white border border-emerald-200 text-emerald-800 px-4 py-2 rounded-full shadow-sm hover:bg-emerald-50 transition-colors text-sm font-medium">
                <Calculator className="w-4 h-4" /> Matematik Çöz
              </button>
            </div>
          )}

          {/* Messages */}
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
              <div className={`flex max-w-[85%] sm:max-w-[75%] gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                
                {/* Avatar */}
                <div className="flex-shrink-0 mt-auto mb-1">
                  {msg.role === 'model' ? (
                     <div className="w-8 h-8 sm:w-10 sm:h-10 bg-emerald-800 rounded-full flex items-center justify-center border-2 border-amber-400 shadow-md">
                       <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
                     </div>
                  ) : (
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-emerald-100 rounded-full flex items-center justify-center border border-emerald-300 shadow-sm">
                       <User className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700" />
                     </div>
                  )}
                </div>

                {/* Bubble */}
                <div className={`p-4 rounded-2xl shadow-sm text-sm sm:text-base leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-emerald-600 text-white rounded-br-none' 
                    : 'bg-white border border-emerald-100 text-gray-800 rounded-bl-none shadow-[0_2px_10px_rgba(4,120,87,0.05)]'
                }`}>
                  {formatText(msg.text)}
                </div>
              </div>
            </div>
          ))}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex justify-start animate-pulse">
              <div className="flex max-w-[80%] gap-3 flex-row">
                 <div className="flex-shrink-0 mt-auto mb-1 w-8 h-8 sm:w-10 sm:h-10 bg-emerald-800 rounded-full flex items-center justify-center border-2 border-amber-400 shadow-md opacity-50">
                   <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
                 </div>
                <div className="p-4 rounded-2xl rounded-bl-none bg-white border border-emerald-100 shadow-sm flex items-center gap-2">
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  <span className="text-emerald-600 text-xs ml-2 italic">Nene düşünüyor...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="bg-white border-t border-emerald-100 p-4 shadow-[0_-5px_15px_rgba(0,0,0,0.02)] z-10 relative">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex gap-2 sm:gap-4 relative">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Nene'ye bir şey yaz yavrum..."
            className="flex-1 bg-gray-50 border border-emerald-200 rounded-full px-6 py-3 sm:py-4 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all shadow-inner text-gray-800 placeholder-gray-400"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-300 disabled:cursor-not-allowed text-white rounded-full w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center shadow-lg transition-transform transform active:scale-95 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2"
          >
            <Send className="w-5 h-5 sm:w-6 sm:h-6 ml-1" />
          </button>
        </form>
        <div className="text-center mt-2">
          <span className="text-[10px] text-emerald-600/60 font-medium">İslami değerlere uygun, güvenilir ve hızlı • Powered by Google Search</span>
        </div>
      </footer>
    </div>
  );
}

```
