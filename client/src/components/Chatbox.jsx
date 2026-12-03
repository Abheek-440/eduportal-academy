import { useEffect, useRef, useState } from "react";

const Chatbox = ({
  socket,
  currentUser,
  receiverId,
  receiverName,
  oldMessages,
}) => {
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState(
    oldMessages || []
  );

  const bottomRef = useRef();

  useEffect(() => {
    setMessages(oldMessages);
  }, [oldMessages]);

  useEffect(() => {
    socket.on("receiveMessage", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => {
      socket.off("receiveMessage");
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  const sendMessage = () => {
    if (!message.trim()) return;

    const data = {
      senderId: currentUser._id,
      senderName: currentUser.name,
      senderRole: currentUser.role,

      receiverId,

      message,
    };

    socket.emit("sendMessage", data);

    setMessage("");
  };

  return (
    <div className="skeuo-card p-5">
      <h2 className="text-2xl font-bold text-[#f3c46b] mb-5">
        Chat with {receiverName}
      </h2>

      <div className="h-[500px] overflow-y-auto skeuo-well p-4 rounded-xl">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`mb-4 flex ${msg.senderId === currentUser._id
                ? "justify-end"
                : "justify-start"
              }`}
          >
            <div
              className={`px-4 py-3 rounded-2xl max-w-[70%] ${msg.senderId === currentUser._id
                  ? "skeuo-btn-emerald text-left font-normal"
                  : "skeuo-card text-[#f5f0e6]"
                }`}
            >
              <p className="text-sm font-bold mb-1">
                {msg.senderName}
              </p>

              <p>{msg.message}</p>
            </div>
          </div>
        ))}

        <div ref={bottomRef}></div>
      </div>

      <div className="flex gap-3 mt-5">
        <input
          type="text"
          placeholder="Type message..."
          value={message}
          onChange={(e) =>
            setMessage(e.target.value)
          }
          className="input-field flex-1"
        />

        <button
          onClick={sendMessage}
          className="btn-primary px-6"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default Chatbox;