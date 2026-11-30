import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import { Send, MessageCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PageBackground from '../components/PageBackground';

const SERVER = 'http://localhost:5000';

export default function Chat() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const authHeader = { headers: { Authorization: `Bearer ${user.token}` } };

  const [conversations, setConversations] = useState([]);
  // The conversation that is open: { boardingId, studentId, title, name }
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  // Load the list of conversations
  const loadConversations = async () => {
    const res = await axios.get(`${SERVER}/api/chat/conversations`, authHeader);
    setConversations(res.data);
  };

  // Connect to Socket.io once, using the login token
  useEffect(() => {
    const socket = io(SERVER, { auth: { token: user.token } });
    socketRef.current = socket;

    // A new message arrived from the server
    socket.on('message', (m) => {
      setMessages((prev) => (prev.some((x) => x._id === m._id) ? prev : [...prev, m]));
      loadConversations();
    });

    loadConversations();
    return () => socket.disconnect();
  }, []);

  // A student can open a chat directly from the details page: /chat?boarding=ID&title=NAME
  useEffect(() => {
    const boardingId = params.get('boarding');
    if (boardingId && user.role === 'student') {
      setActive({
        boardingId,
        studentId: user._id,
        title: params.get('title') || 'Boarding',
        name: 'Owner',
      });
    }
  }, []);

  // When a conversation is opened: join its room and load the old messages
  useEffect(() => {
    if (!active) return;
    socketRef.current.emit('join', { boardingId: active.boardingId, studentId: active.studentId });
    axios
      .get(`${SERVER}/api/chat/${active.boardingId}/${active.studentId}`, authHeader)
      .then((res) => setMessages(res.data));
  }, [active]);

  // Always scroll to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send a message
  const send = (e) => {
    e.preventDefault();
    if (!text.trim() || !active) return;
    socketRef.current.emit('send', {
      boardingId: active.boardingId,
      studentId: active.studentId,
      text,
    });
    setText('');
  };

  return (
    <PageBackground image="/hero.jpg">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-white mb-6 flex items-center gap-2">
          <MessageCircle /> Messages
        </h1>

        <div className="grid md:grid-cols-3 gap-4 h-[70vh]">
          {/* Conversations list */}
          <div className="bg-white rounded-2xl shadow-lg overflow-y-auto">
            {conversations.length === 0 && (
              <p className="p-6 text-sm text-slate-500">No conversations yet.</p>
            )}
            {conversations.map((c) => {
              const isActive =
                active && active.boardingId === c.boardingId && active.studentId === c.studentId;
              return (
                <button
                  key={`${c.boardingId}-${c.studentId}`}
                  onClick={() =>
                    setActive({
                      boardingId: c.boardingId,
                      studentId: c.studentId,
                      title: c.boardingTitle,
                      name: c.studentName,
                    })
                  }
                  className={`w-full text-left px-4 py-3 border-b border-slate-100 hover:bg-slate-50 ${
                    isActive ? 'bg-brand-50' : ''
                  }`}
                >
                  <p className="font-medium text-slate-800">{c.boardingTitle}</p>
                  <p className="text-xs text-slate-400">
                    {user.role === 'owner' ? `Student: ${c.studentName}` : 'Owner chat'}
                  </p>
                  <p className="text-sm text-slate-500 truncate mt-1">{c.lastMessage}</p>
                </button>
              );
            })}
          </div>

          {/* Open conversation */}
          <div className="md:col-span-2 bg-white rounded-2xl shadow-lg flex flex-col overflow-hidden">
            {!active ? (
              <div className="flex-1 flex items-center justify-center text-slate-400">
                Select a conversation
              </div>
            ) : (
              <>
                <div className="px-5 py-3 border-b border-slate-100 font-semibold text-slate-800">
                  {active.title}
                  {user.role === 'owner' && (
                    <span className="text-sm font-normal text-slate-500"> with {active.name}</span>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-slate-50">
                  {messages.map((m) => {
                    const mine = m.sender === user._id;
                    return (
                      <div key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${
                            mine
                              ? 'bg-brand-600 text-white rounded-br-sm'
                              : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                          }`}
                        >
                          {m.text}
                          <p className={`text-[10px] mt-1 ${mine ? 'text-indigo-200' : 'text-slate-400'}`}>
                            {new Date(m.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottomRef} />
                </div>

                <form onSubmit={send} className="p-3 border-t border-slate-100 flex gap-2">
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <button
                    type="submit"
                    className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl px-4 transition"
                  >
                    <Send size={18} />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </PageBackground>
  );
}