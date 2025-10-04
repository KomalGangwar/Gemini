import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, Trash2, Send, Image, Copy, Moon, Sun, LogOut, Menu, X, Check } from 'lucide-react';

// Simple state management
let globalState = {
  user: null,
  chatrooms: [],
  currentChatroom: null,
  messages: {},
  darkMode: true,
  isTyping: false
};

const listeners = new Set();

const setState = (newState) => {
  globalState = { ...globalState, ...newState };
  listeners.forEach(listener => listener(globalState));
  // Save to localStorage
  localStorage.setItem('geminiCloneData', JSON.stringify({
    user: globalState.user,
    chatrooms: globalState.chatrooms,
    messages: globalState.messages,
    darkMode: globalState.darkMode
  }));
};

const useGlobalState = () => {
  const [state, setLocalState] = useState(globalState);
  
  useEffect(() => {
    const listener = (newState) => setLocalState(newState);
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, []);
  
  return [state, setState];
};

// Load from localStorage on start
const loadFromStorage = () => {
  const stored = localStorage.getItem('geminiCloneData');
  if (stored) {
    const data = JSON.parse(stored);
    globalState = { ...globalState, ...data };
  }
};

// Toast Component
const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-slide-in ${
      type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500'
    } text-white`}>
      <Check className="w-5 h-5" />
      <span>{message}</span>
    </div>
  );
};

// OTP Login Component
const OTPLogin = ({ onLogin }) => {
  const [countries, setCountries] = useState([
    { name: 'India', code: 'IN', dial: '+91' },
    { name: 'United States', code: 'US', dial: '+1' },
    { name: 'United Kingdom', code: 'GB', dial: '+44' },
    { name: 'Canada', code: 'CA', dial: '+1' },
    { name: 'Australia', code: 'AU', dial: '+61' }
  ]);
  const [selectedCountry, setSelectedCountry] = useState(countries[0]);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [state] = useGlobalState();

  useEffect(() => {
    fetch('https://restcountries.com/v3.1/all')
      .then(res => res.json())
      .then(data => {
        const formatted = data
          .map(c => ({
            name: c.name.common,
            code: c.cca2,
            dial: c.idd.root + (c.idd.suffixes?.[0] || '')
          }))
          .filter(c => c.dial)
          .sort((a, b) => a.name.localeCompare(b.name));
        if (formatted.length > 0) {
          setCountries(formatted);
          setSelectedCountry(formatted.find(c => c.code === 'IN') || formatted[0]);
        }
      })
      .catch(() => {});
  }, []);

  const sendOTP = () => {
    if (!phone || phone.length < 6) {
      setToast({ message: 'Please enter a valid phone number', type: 'error' });
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setOtpSent(true);
      setLoading(false);
      setToast({ message: 'OTP sent successfully! Use: 123456', type: 'success' });
    }, 1500);
  };

  const verifyOTP = () => {
    if (otp === '123456') {
      setToast({ message: 'Login successful!', type: 'success' });
      setTimeout(() => {
        onLogin({ phone: selectedCountry.dial + phone });
      }, 500);
    } else {
      setToast({ message: 'Invalid OTP. Try: 123456', type: 'error' });
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${
      state.darkMode ? 'bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900' : 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50'
    }`}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      <div className={`w-full max-w-md p-8 rounded-2xl shadow-2xl backdrop-blur-lg ${
        state.darkMode ? 'bg-gray-800/90 border border-purple-500/30' : 'bg-white/90 border border-purple-200'
      }`}>
        <div className="text-center mb-8">
          <div className={`inline-block p-3 rounded-full mb-4 ${
            state.darkMode ? 'bg-gradient-to-r from-purple-500 to-pink-500' : 'bg-gradient-to-r from-blue-500 to-purple-500'
          }`}>
            <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
            </svg>
          </div>
          <h1 className={`text-3xl font-bold ${state.darkMode ? 'text-white' : 'text-gray-900'}`}>
            Welcome to Gemini
          </h1>
          <p className={`mt-2 ${state.darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            Sign in to continue
          </p>
        </div>

        <div className="space-y-6">
          {!otpSent ? (
            <>
              <div>
                <label className={`block text-sm font-medium mb-2 ${state.darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                  Country
                </label>
                <div className="relative">
                  <select
                    value={selectedCountry?.code || ''}
                    onChange={(e) => {
                      const country = countries.find(c => c.code === e.target.value);
                      if (country) setSelectedCountry(country);
                    }}
                    className={`w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-purple-500 outline-none cursor-pointer ${
                      state.darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  >
                    {countries.map(c => (
                      <option key={c.code} value={c.code}>
                        {c.name} ({c.dial})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${state.darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                  Phone Number
                </label>
                <div className="flex gap-2">
                  <div className={`px-4 py-3 rounded-lg border ${
                    state.darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'
                  }`}>
                    {selectedCountry?.dial}
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="1234567890"
                    className={`flex-1 px-4 py-3 rounded-lg border focus:ring-2 focus:ring-purple-500 outline-none ${
                      state.darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  />
                </div>
              </div>
            </>
          ) : (
            <div>
              <label className={`block text-sm font-medium mb-2 ${state.darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                Enter OTP
              </label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                className={`w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-purple-500 outline-none text-center text-2xl tracking-widest ${
                  state.darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
              <p className={`mt-2 text-sm text-center ${state.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Hint: Use 123456
              </p>
            </div>
          )}

          <button
            onClick={otpSent ? verifyOTP : sendOTP}
            disabled={loading || (!otpSent && (!phone || phone.length < 6))}
            className="w-full py-3 rounded-lg font-semibold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {loading ? 'Processing...' : otpSent ? 'Verify OTP' : 'Send OTP'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Message Component
const Message = ({ message, onCopy, darkMode }) => {
  const [showCopy, setShowCopy] = useState(false);
  const isAI = message.sender === 'ai';

  return (
    <div className={`flex ${isAI ? 'justify-start' : 'justify-end'} mb-4 animate-fade-in`}>
      <div
        className="max-w-[80%] relative group"
        onMouseEnter={() => setShowCopy(true)}
        onMouseLeave={() => setShowCopy(false)}
      >
        {message.image && (
          <img src={message.image} alt="Upload" className="rounded-lg mb-2 max-h-64 object-cover" />
        )}
        <div className={`px-4 py-3 rounded-2xl ${
          isAI
            ? darkMode ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-900'
            : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
        }`}>
          <p className="whitespace-pre-wrap">{message.text}</p>
        </div>
        <div className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-600'} ${isAI ? 'text-left' : 'text-right'}`}>
          {new Date(message.timestamp).toLocaleTimeString()}
        </div>
        {showCopy && (
          <button
            onClick={() => onCopy(message.text)}
            className={`absolute -top-8 right-0 p-2 rounded-lg ${
              darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-white hover:bg-gray-100'
            } shadow-lg transition-all opacity-0 group-hover:opacity-100`}
          >
            <Copy className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

// Main Chat App
const App = () => {
  const [state, setState] = useGlobalState();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [toast, setToast] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  
  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  useEffect(() => {
    loadFromStorage();
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [state.messages, state.currentChatroom, state.isTyping]);

  const currentMessages = state.currentChatroom && state.messages[state.currentChatroom.id] 
    ? state.messages[state.currentChatroom.id] 
    : [];

  const createChatroom = () => {
    const newRoom = {
      id: Date.now().toString(),
      title: `Chat ${state.chatrooms.length + 1}`,
      createdAt: Date.now()
    };
    setState({
      chatrooms: [...state.chatrooms, newRoom],
      currentChatroom: newRoom,
      messages: { ...state.messages, [newRoom.id]: [] }
    });
    setToast({ message: 'New chatroom created!', type: 'success' });
  };

  const deleteChatroom = (id) => {
    const newMessages = { ...state.messages };
    delete newMessages[id];
    setState({
      chatrooms: state.chatrooms.filter(r => r.id !== id),
      currentChatroom: state.currentChatroom?.id === id ? null : state.currentChatroom,
      messages: newMessages
    });
    setToast({ message: 'Chatroom deleted', type: 'success' });
  };

  const handleSendMessage = () => {
    if ((!messageInput.trim() && !imagePreview) || !state.currentChatroom) {
      setToast({ message: 'Please type a message', type: 'error' });
      return;
    }

    const userMessageText = messageInput;
    const newMessage = {
      id: Date.now().toString(),
      text: messageInput,
      image: imagePreview,
      sender: 'user',
      timestamp: Date.now()
    };

    const roomId = state.currentChatroom.id;
    const currentRoomMessages = state.messages[roomId] || [];
    
    setState({
      messages: {
        ...state.messages,
        [roomId]: [...currentRoomMessages, newMessage]
      }
    });

    setMessageInput('');
    setImagePreview(null);
    setToast({ message: 'Message sent!', type: 'success' });

    // Simulate AI response
    setState({ isTyping: true });
    setTimeout(() => {
      const responses = [
        `That's an interesting question about "${userMessageText}"! Let me help you with that. Based on my understanding, there are several key aspects to consider here.`,
        `Great question regarding "${userMessageText}"! From my analysis, this is a fascinating topic that deserves deeper exploration.`,
        `I can definitely help you with "${userMessageText}". Here's what I think based on the information available.`,
        `Thanks for asking about "${userMessageText}"! That's a thoughtful query. Let me share my perspective on this.`,
        `Interesting point about "${userMessageText}"! Based on current knowledge, I believe there are multiple angles to consider.`
      ];
      
      const aiResponse = {
        id: (Date.now() + 1).toString(),
        text: responses[Math.floor(Math.random() * responses.length)],
        sender: 'ai',
        timestamp: Date.now()
      };
      
      const updatedMessages = [...(globalState.messages[roomId] || []), aiResponse];
      setState({
        messages: {
          ...globalState.messages,
          [roomId]: updatedMessages
        },
        isTyping: false
      });
    }, 2000);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const copyMessage = (text) => {
    navigator.clipboard.writeText(text);
    setToast({ message: 'Copied to clipboard!', type: 'success' });
  };

  const handleSearch = (value) => {
    setSearchQuery(value);
  };

  const filteredChatrooms = (state.chatrooms || []).filter(room =>
    room.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const logout = () => {
    setState({ user: null, currentChatroom: null });
    localStorage.removeItem('geminiCloneData');
  };

  if (!state.user) {
    return <OTPLogin onLogin={(userData) => setState({ user: userData })} />;
  }

  return (
    <div className={`h-screen flex ${state.darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-80' : 'w-0'} transition-all duration-300 flex-shrink-0 ${
        state.darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      } border-r overflow-hidden`}>
        <div className="flex flex-col h-full">
          <div className={`p-4 border-b ${state.darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-xl font-bold ${state.darkMode ? 'text-white' : 'text-gray-900'}`}>
                Chatrooms
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setState({ darkMode: !state.darkMode })}
                  className={`p-2 rounded-lg ${state.darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                >
                  {state.darkMode ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5" />}
                </button>
                <button
                  onClick={logout}
                  className={`p-2 rounded-lg ${state.darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                >
                  <LogOut className="w-5 h-5 text-red-500" />
                </button>
              </div>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search chatrooms..."
                className={`w-full pl-10 pr-4 py-2 rounded-lg border focus:ring-2 focus:ring-purple-500 outline-none ${
                  state.darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-gray-50 border-gray-300'
                }`}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {filteredChatrooms.map(room => (
              <div
                key={room.id}
                className={`p-3 rounded-lg cursor-pointer flex items-center justify-between group ${
                  state.currentChatroom?.id === room.id
                    ? state.darkMode ? 'bg-purple-600' : 'bg-purple-500 text-white'
                    : state.darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                }`}
                onClick={() => setState({ currentChatroom: room })}
              >
                <span className={`font-medium truncate ${
                  state.currentChatroom?.id === room.id ? 'text-white' : state.darkMode ? 'text-white' : 'text-gray-900'
                }`}>
                  {room.title}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteChatroom(room.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </button>
              </div>
            ))}
          </div>

          <div className={`p-4 border-t ${state.darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <button
              onClick={createChatroom}
              className="w-full py-3 rounded-lg font-semibold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <Plus className="w-5 h-5" />
              New Chat
            </button>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        <div className={`p-4 border-b ${state.darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} flex items-center gap-4`}>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`p-2 rounded-lg ${state.darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <h1 className={`text-xl font-bold ${state.darkMode ? 'text-white' : 'text-gray-900'}`}>
            {state.currentChatroom?.title || 'Select a chatroom'}
          </h1>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {!state.currentChatroom ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <div className={`text-6xl mb-4 ${state.darkMode ? 'text-gray-600' : 'text-gray-300'}`}>💬</div>
                <p className={`text-xl ${state.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Select a chatroom or create a new one to start messaging
                </p>
              </div>
            </div>
          ) : (
            <>
              {currentMessages.map(msg => (
                <Message key={msg.id} message={msg} onCopy={copyMessage} darkMode={state.darkMode} />
              ))}
              {state.isTyping && (
                <div className="flex justify-start mb-4">
                  <div className={`px-4 py-3 rounded-2xl ${state.darkMode ? 'bg-gray-800' : 'bg-gray-200'}`}>
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </>
          )}
        </div>

        {state.currentChatroom && (
          <div className={`p-4 border-t ${state.darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            {imagePreview && (
              <div className="mb-4 relative inline-block">
                <img src={imagePreview} alt="Preview" className="h-24 rounded-lg" />
                <button
                  onClick={() => setImagePreview(null)}
                  className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <div className="flex gap-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className={`p-3 rounded-lg ${state.darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-all`}
              >
                <Image className="w-6 h-6" />
              </button>
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Message Gemini..."
                className={`flex-1 px-4 py-3 rounded-lg border focus:ring-2 focus:ring-purple-500 outline-none ${
                  state.darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-gray-50 border-gray-300'
                }`}
              />
              <button
                onClick={handleSendMessage}
                className="px-6 py-3 rounded-lg font-semibold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 flex items-center gap-2 transition-all active:scale-95"
              >
                <Send className="w-5 h-5" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default App;