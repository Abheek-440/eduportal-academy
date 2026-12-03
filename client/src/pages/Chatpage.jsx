import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useSearchParams, Link } from "react-router-dom";
import socket from "../socket";
import { API_BASE_URL } from "../config/apiConfig";
import {
  FaSearch,
  FaPaperPlane,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaShieldAlt,
  FaCircle,
  FaCheckDouble,
  FaArrowLeft,
  FaComments,
  FaCommentDots
} from "react-icons/fa";

const Chatpage = () => {
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");

  const [searchParams] = useSearchParams();
  const preselectedUserId = searchParams.get("userId") || searchParams.get("teacherId");

  const [contacts, setContacts] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(true);

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const activeContactRef = useRef(activeContact);

  // Keep activeContactRef synced with state
  useEffect(() => {
    activeContactRef.current = activeContact;
  }, [activeContact]);

  // Auto-scroll to bottom of messages window
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Fetch contact list
  const fetchContacts = async () => {
    try {
      setLoadingContacts(true);
      const res = await axios.get(`${API_BASE_URL}/api/messages/contacts`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setContacts(res.data);

      // If preselected user is passed in URL query param, pick that contact
      if (preselectedUserId) {
        const found = res.data.find((c) => c._id === preselectedUserId);
        if (found) {
          setActiveContact(found);
          setShowMobileSidebar(false);
        } else if (res.data.length > 0) {
          setActiveContact(res.data[0]);
        }
      } else if (res.data.length > 0 && !activeContactRef.current) {
        setActiveContact(res.data[0]);
      }
    } catch (err) {
      console.error("Failed to load contacts:", err);
    } finally {
      setLoadingContacts(false);
    }
  };

  // Fetch message history for active contact
  const fetchMessages = async (contactId) => {
    if (!contactId || !currentUser) return;
    try {
      setLoadingMessages(true);
      const res = await axios.get(
        `${API_BASE_URL}/api/messages/${currentUser._id}/${contactId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessages(res.data);
    } catch (err) {
      console.error("Failed to load messages:", err);
    } finally {
      setLoadingMessages(false);
    }
  };

  // Initial load and socket listeners setup
  useEffect(() => {
    if (!currentUser) return;

    // Register user with socket server
    socket.emit("join", currentUser._id);

    // Listen to online users list
    socket.on("onlineUsers", (userList) => {
      setOnlineUsers(userList);
    });

    // Listen to incoming real-time messages
    socket.on("receiveMessage", (newMsg) => {
      const currentActive = activeContactRef.current;

      // STRICT CONVERSATION FILTER: Only append message to current active chat window!
      if (
        currentActive &&
        (newMsg.senderId === currentActive._id || newMsg.receiverId === currentActive._id)
      ) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === newMsg._id)) return prev;
          return [...prev, newMsg];
        });
      }

      // Update last message in contact list preview
      setContacts((prevContacts) =>
        prevContacts.map((c) => {
          if (c._id === newMsg.senderId || c._id === newMsg.receiverId) {
            return {
              ...c,
              lastMessage: newMsg.message,
              lastMessageTime: newMsg.createdAt,
            };
          }
          return c;
        })
      );
    });

    // Listen to typing indicator
    socket.on("userTyping", ({ senderId }) => {
      const currentActive = activeContactRef.current;
      if (currentActive && senderId === currentActive._id) {
        setIsTyping(true);
      }
    });

    socket.on("userStopTyping", ({ senderId }) => {
      const currentActive = activeContactRef.current;
      if (currentActive && senderId === currentActive._id) {
        setIsTyping(false);
      }
    });

    fetchContacts();

    return () => {
      socket.off("onlineUsers");
      socket.off("receiveMessage");
      socket.off("userTyping");
      socket.off("userStopTyping");
    };
  }, []);

  // Fetch messages when active contact changes
  useEffect(() => {
    if (activeContact) {
      fetchMessages(activeContact._id);
      setIsTyping(false);
    }
  }, [activeContact]);

  // Scroll to bottom on message list change
  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20 px-6">
        <div className="skeuo-leather p-10 rounded-3xl text-center max-w-md w-full">
          <div className="w-16 h-16 skeuo-well rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FaComments className="text-4xl text-[#f3c46b]" />
          </div>
          <h2 className="text-2xl font-bold text-[#faf6ee] mb-2">Direct Chat Authentication</h2>
          <p className="text-[#d6cfc2] text-sm mb-6">
            Please log in to communicate with teachers, students, and classmates in real-time.
          </p>
          <Link
            to="/login"
            className="btn-primary w-full py-3 rounded-xl block"
          >
            Log In to Chat
          </Link>
        </div>
      </div>
    );
  }

  // Handle typing status broadcast
  const handleInputChange = (e) => {
    setMessageInput(e.target.value);
    if (!activeContact) return;

    socket.emit("typing", {
      senderId: currentUser._id,
      receiverId: activeContact._id,
    });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("stopTyping", {
        senderId: currentUser._id,
        receiverId: activeContact._id,
      });
    }, 1500);
  };

  // Send WhatsApp message
  const sendMessage = (e) => {
    e?.preventDefault();
    if (!messageInput.trim() || !activeContact) return;

    const data = {
      senderId: currentUser._id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      receiverId: activeContact._id,
      message: messageInput.trim(),
    };

    socket.emit("sendMessage", data);

    socket.emit("stopTyping", {
      senderId: currentUser._id,
      receiverId: activeContact._id,
    });

    setMessageInput("");
  };

  // Filter contact list
  const filteredContacts = contacts.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole =
      filterRole === "all" ||
      (filterRole === "instructor" && (c.role === "instructor" || c.role === "teacher")) ||
      (filterRole === "student" && c.role === "student") ||
      (filterRole === "admin" && c.role === "admin");

    return matchesSearch && matchesRole;
  });

  // Get user role badge formatting
  const getRoleBadge = (role) => {
    if (role === "instructor" || role === "teacher") {
      return (
        <span className="text-[10px] skeuo-badge px-2 py-0.5 flex items-center gap-1 text-purple-300 border-purple-400/40">
          <FaChalkboardTeacher /> Teacher
        </span>
      );
    }
    if (role === "admin") {
      return (
        <span className="text-[10px] skeuo-badge px-2 py-0.5 flex items-center gap-1">
          <FaShieldAlt /> Admin
        </span>
      );
    }
    return (
      <span className="text-[10px] skeuo-badge px-2 py-0.5 flex items-center gap-1 text-sky-300 border-sky-400/40">
        <FaUserGraduate /> Student
      </span>
    );
  };

  return (
    <div className="min-h-screen pt-24 pb-8 px-2 md:px-6 max-w-7xl mx-auto flex flex-col">
      
      {/* Main Skeuomorphic Messenger Console */}
      <div className="skeuo-card rounded-3xl overflow-hidden flex flex-col md:flex-row h-[calc(100vh-120px)] min-h-[550px] relative">
        
        {/* LEFT SIDEBAR: CONTACTS LIST */}
        <div
          className={`${
            showMobileSidebar ? "flex" : "hidden"
          } md:flex flex-col w-full md:w-80 lg:w-96 bg-[#181c23] border-r border-black/80 shrink-0 h-full`}
        >
          {/* Current User Header */}
          <div className="p-4 skeuo-leather rounded-none border-x-0 border-t-0 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-to-b from-[#e0a444] to-[#996012] border border-[#edc06d] flex items-center justify-center font-bold text-[#191106] shadow-md">
                  {currentUser.name?.charAt(0).toUpperCase()}
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-[#181c23] rounded-full"></span>
              </div>

              <div>
                <h3 className="font-bold text-[#faf6ee] text-sm line-clamp-1">{currentUser.name}</h3>
                <div className="flex items-center gap-1 mt-0.5">
                  {getRoleBadge(currentUser.role)}
                </div>
              </div>
            </div>

            <div className="skeuo-badge text-xs px-2.5 py-1">
              Live Chat
            </div>
          </div>

          {/* Search Bar & Filter Tabs */}
          <div className="p-3 bg-[#15181f] border-b border-black/80">
            <div className="relative">
              <FaSearch className="absolute left-3.5 top-3 text-[#a9a295] text-xs" />
              <input
                type="text"
                placeholder="Search teacher, student, or admin..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-9 pr-4 py-2 text-xs"
              />
            </div>

            {/* Filter Tabs */}
            <div className="skeuo-tab-rail flex gap-1 mt-2 p-1">
              <button
                onClick={() => setFilterRole("all")}
                className={`flex-1 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  filterRole === "all"
                    ? "skeuo-tab-active"
                    : "text-[#a9a295] hover:text-white"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterRole("instructor")}
                className={`flex-1 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  filterRole === "instructor"
                    ? "skeuo-tab-active"
                    : "text-[#a9a295] hover:text-white"
                }`}
              >
                Teachers
              </button>
              <button
                onClick={() => setFilterRole("student")}
                className={`flex-1 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  filterRole === "student"
                    ? "skeuo-tab-active"
                    : "text-[#a9a295] hover:text-white"
                }`}
              >
                Students
              </button>
              <button
                onClick={() => setFilterRole("admin")}
                className={`flex-1 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  filterRole === "admin"
                    ? "skeuo-tab-active"
                    : "text-[#a9a295] hover:text-white"
                }`}
              >
                Admins
              </button>
            </div>
          </div>

          {/* Contacts List Scrollable */}
          <div className="flex-1 overflow-y-auto divide-y divide-black/60">
            {loadingContacts ? (
              <div className="p-8 text-center text-[#a9a295] text-xs flex flex-col items-center gap-2">
                <div className="w-6 h-6 border-2 border-[#f3c46b] border-t-transparent rounded-full animate-spin"></div>
                Loading chat contacts...
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="p-8 text-center text-[#a9a295] text-xs">
                No users found.
              </div>
            ) : (
              filteredContacts.map((contact) => {
                const isOnline = onlineUsers.includes(contact._id);
                const isSelected = activeContact?._id === contact._id;

                return (
                  <div
                    key={contact._id}
                    onClick={() => {
                      setActiveContact(contact);
                      setShowMobileSidebar(false);
                    }}
                    className={`p-3.5 flex items-center gap-3 cursor-pointer transition-all ${
                      isSelected
                        ? "bg-[#26201a] border-l-4 border-[#f3c46b] shadow-inner"
                        : "hover:bg-white/5"
                    }`}
                  >
                    {/* User Avatar */}
                    <div className="relative shrink-0">
                      <div className="w-11 h-11 rounded-full skeuo-well flex items-center justify-center text-[#faf6ee] font-bold text-sm">
                        {contact.name?.charAt(0).toUpperCase()}
                      </div>
                      {isOnline && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-[#181c23] rounded-full"></span>
                      )}
                    </div>

                    {/* Contact Info & Last Message */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-0.5">
                        <h4 className="font-bold text-[#faf6ee] text-sm truncate">{contact.name}</h4>
                        {contact.lastMessageTime && (
                          <span className="text-[10px] text-[#a9a295] font-medium">
                            {new Date(contact.lastMessageTime).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs text-[#a9a295] truncate">
                          {contact.lastMessage || "Click to start conversation"}
                        </p>
                        {getRoleBadge(contact.role)}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT MAIN CHAT AREA */}
        <div
          className={`${
            !showMobileSidebar ? "flex" : "hidden"
          } md:flex flex-col flex-1 bg-[#14171d] h-full relative`}
        >
          {activeContact ? (
            <>
              {/* CHAT HEADER */}
              <div className="p-3.5 px-6 skeuo-card rounded-none border-x-0 border-t-0 flex items-center justify-between z-10">
                <div className="flex items-center gap-3">
                  {/* Mobile Back Button */}
                  <button
                    onClick={() => setShowMobileSidebar(true)}
                    className="md:hidden text-[#d6cfc2] hover:text-white p-1"
                  >
                    <FaArrowLeft />
                  </button>

                  <div className="relative">
                    <div className="w-10 h-10 rounded-full skeuo-well border border-[#c8872a]/50 flex items-center justify-center font-bold text-[#faf6ee]">
                      {activeContact.name?.charAt(0).toUpperCase()}
                    </div>
                    {onlineUsers.includes(activeContact._id) && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-[#1b2028] rounded-full"></span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-bold text-[#faf6ee] text-base flex items-center gap-2">
                      {activeContact.name}
                      {getRoleBadge(activeContact.role)}
                    </h3>
                    <p className="text-xs text-[#d6cfc2] flex items-center gap-1.5">
                      {isTyping ? (
                        <span className="text-[#f3c46b] font-semibold animate-pulse flex items-center gap-1">
                          <FaCommentDots /> typing...
                        </span>
                      ) : onlineUsers.includes(activeContact._id) ? (
                        <span className="text-emerald-400 flex items-center gap-1 font-medium">
                          <FaCircle className="text-[8px]" /> Online
                        </span>
                      ) : (
                        <span className="text-[#a9a295]">Offline</span>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* MESSAGES THREAD */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 skeuo-well rounded-none border-x-0 relative">
                {loadingMessages ? (
                  <div className="flex justify-center items-center h-full">
                    <div className="w-8 h-8 border-2 border-[#f3c46b] border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center text-[#a9a295]">
                    <FaComments className="text-4xl text-[#f3c46b]/40 mb-2" />
                    <p className="font-semibold text-sm">No message history yet</p>
                    <p className="text-xs text-[#8c8579]">Send a message below to start chatting!</p>
                  </div>
                ) : (
                  messages.map((msg, index) => {
                    const isMe = msg.senderId === currentUser._id;
                    const msgTime = new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    });

                    return (
                      <div
                        key={msg._id || index}
                        className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                      >
                        <div
                          className={`max-w-[85%] md:max-w-[70%] p-3.5 px-4 rounded-2xl text-sm relative transition-all ${
                            isMe
                              ? "skeuo-btn-emerald text-left font-normal rounded-br-none"
                              : "skeuo-card text-[#f5f0e6] rounded-bl-none"
                          }`}
                        >
                          {!isMe && (
                            <p className="text-[11px] font-bold text-[#f3c46b] mb-1">
                              {msg.senderName || activeContact.name}
                            </p>
                          )}

                          <p className="whitespace-pre-wrap leading-relaxed">{msg.message}</p>

                          <div
                            className={`flex items-center gap-1 justify-end text-[10px] mt-1.5 ${
                              isMe ? "text-emerald-100" : "text-[#a9a295]"
                            }`}
                          >
                            <span>{msgTime}</span>
                            {isMe && <FaCheckDouble className="text-xs text-emerald-100" />}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                {isTyping && (
                  <div className="flex items-center gap-2 skeuo-card p-2.5 px-4 rounded-2xl w-fit text-xs text-[#f3c46b]">
                    <span className="w-2 h-2 bg-[#f3c46b] rounded-full animate-ping"></span>
                    {activeContact.name} is typing...
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* INPUT TOOLBAR */}
              <form
                onSubmit={sendMessage}
                className="p-3 px-4 bg-[#1a1e24] border-t border-black/80 flex items-center gap-3"
              >
                <input
                  type="text"
                  placeholder={`Type a message to ${activeContact.name}...`}
                  value={messageInput}
                  onChange={handleInputChange}
                  className="input-field flex-1 py-3 text-sm"
                />

                <button
                  type="submit"
                  disabled={!messageInput.trim()}
                  className={`p-3.5 rounded-xl font-bold transition-all flex items-center justify-center ${
                    messageInput.trim()
                      ? "btn-primary px-4"
                      : "skeuo-well text-[#6b655c] cursor-not-allowed px-4"
                  }`}
                >
                  <FaPaperPlane className="text-sm" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-[#a9a295]">
              <FaComments className="text-5xl text-[#f3c46b]/40 mb-3" />
              <h3 className="text-lg font-bold text-[#faf6ee]">Direct Messaging</h3>
              <p className="text-xs text-[#a9a295]">Select a teacher or student from the sidebar to chat.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default Chatpage;