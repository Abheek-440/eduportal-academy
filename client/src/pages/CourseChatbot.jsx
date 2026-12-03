import { useState } from "react";
import axios from "axios";
import { FaRobot, FaUser, FaPaperPlane } from "react-icons/fa";
import { API_BASE_URL } from "../config/apiConfig";

const CourseChatbot = () => {
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);

    const [messages, setMessages] = useState([
        {
            sender: "bot",
            text: "Hello! I am your AI course assistant. Tell me what you want to learn.",
        },
    ]);

    const sendMessage = async () => {
        if (!input.trim()) return;

        const userText = input;

        setMessages((prev) => [
            ...prev,
            {
                sender: "user",
                text: userText,
            },
        ]);

        setInput("");
        setLoading(true);

        try {
            const res = await axios.post(
                `${API_BASE_URL}/api/chatbot/course-recommend`,
                {
                    message: userText,
                }
            );

            setMessages((prev) => [
                ...prev,
                {
                    sender: "bot",
                    text: res.data.reply,
                },
            ]);
        } catch (error) {
            setMessages((prev) => [
                ...prev,
                {
                    sender: "bot",
                    text:
                        error.response?.data?.reply ||
                        "Something went wrong. Please try again.",
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const enterSend = (e) => {
        if (e.key === "Enter") {
            sendMessage();
        }
    };

    return (
        <div className="min-h-screen skeuo-bg-ai px-4 py-10 pt-24">
            <div className="max-w-4xl mx-auto skeuo-card overflow-hidden">
                <div className="skeuo-leather p-5 flex items-center gap-3 rounded-none border-x-0 border-t-0">
                    <div className="w-11 h-11 rounded-xl skeuo-well flex items-center justify-center">
                        <FaRobot className="text-2xl text-[#f3c46b]" />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-[#faf6ee]">
                            AI Course Recommendation Chatbot
                        </h1>

                        <p className="text-sm text-[#d6cfc2]">
                            Ask me which course is best for you
                        </p>
                    </div>
                </div>

                <div className="h-[550px] overflow-y-auto skeuo-well m-4 p-5 rounded-2xl">
                    {messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`flex mb-4 ${msg.sender === "user" ? "justify-end" : "justify-start"
                                }`}
                        >
                            <div
                                className={`flex gap-3 max-w-[80%] ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"
                                    }`}
                            >
                                <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border shadow-md ${msg.sender === "user"
                                            ? "skeuo-btn-emerald border-[#34d399]"
                                            : "bg-gradient-to-b from-[#e0a444] to-[#996012] text-[#191106] border-[#edc06d]"
                                        }`}
                                >
                                    {msg.sender === "user" ? <FaUser /> : <FaRobot />}
                                </div>

                                <div
                                    className={`p-4 rounded-2xl whitespace-pre-line ${msg.sender === "user"
                                            ? "skeuo-btn-emerald text-left font-normal"
                                            : "skeuo-card text-[#f5f0e6]"
                                        }`}
                                >
                                    {msg.text}
                                </div>
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <p className="text-[#d6cfc2] text-sm">
                            AI is typing...
                        </p>
                    )}
                </div>

                <div className="p-5 border-t border-black/70 bg-[#1a1e24] flex gap-3">
                    <input
                        type="text"
                        placeholder="Example: I want to learn React"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={enterSend}
                        className="input-field flex-1"
                    />

                    <button
                        onClick={sendMessage}
                        disabled={loading}
                        className="btn-primary px-6 rounded-xl flex items-center gap-2 disabled:opacity-50"
                    >
                        <FaPaperPlane />
                        Send
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CourseChatbot;