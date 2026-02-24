import React, { useEffect, useRef, useState } from "react";
import { connectWS } from "./webSocket/ws";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const App = () => {
  const [userName, setUserName] = useState(null);
  const [isUserRegistered, setIsUserRegistered] = useState(false);
  const socket = useRef(null);
  const [userMsg, setUserMsg] = useState("");
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
const bottomRef = useRef(null);
  // Register user
  const handleRegistrationSubmit = (e) => {
    e.preventDefault();
    if (userName) setIsUserRegistered(true);
  };

  // Send message
  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!userMsg) return;

    const newMsg = { userName, msg: userMsg };
    setMessages((prev) => [...prev, newMsg]);
    socket.current.emit("chat", newMsg);
    setUserMsg("");
  };

  // Socket.io setup
  useEffect(() => {
    if (isUserRegistered) {
      socket.current = connectWS();

      socket.current.on("connect", () => {
        socket.current.emit("userName", userName);
      });

      socket.current.on("userJoined", (name) =>
        toast(`${name} joined the chat!`),
      );

      socket.current.on("typing", (name) => {
        if (name === userName) return; // don't show yourself typing

        setTypingUsers((prev) => {
          if (prev.includes(name)) return prev;
          return [...prev, name];
        });

        setTimeout(() => {
          setTypingUsers((prev) => prev.filter((u) => u !== name));
        }, 1500);
      });

      socket.current.on("chat", (incomingMsg) =>
        setMessages((prev) => [...prev, incomingMsg]),
      );

      return () => {
        socket.current.off("chat");
        socket.current.off("typing");
        socket.current.off("userJoined");
        socket.current.disconnect();
      };
    }
  }, [isUserRegistered, userName]);

  useEffect(() => {
  bottomRef.current?.scrollIntoView({ behavior: "smooth" });
}, [messages]);

  const typingTimeout = useRef(null);

  const handleTyping = () => {
    if (typingTimeout.current) return;

    socket.current.emit("typing", userName);

    typingTimeout.current = setTimeout(() => {
      typingTimeout.current = null;
    }, 1500);
  };

  return (
      <div className="h-screen w-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
        {!isUserRegistered ? (
          <form
            onSubmit={handleRegistrationSubmit}
            className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md w-full max-w-sm"
          >
            <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
              Start Group Chat
            </h2>
            <input
              type="text"
              placeholder="Enter your name"
              className="w-full p-2 mb-4 rounded border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              onChange={(e) => setUserName(e.target.value)}
            />
            <button
              type="submit"
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 rounded"
            >
              Sign Up
            </button>
           
          </form>
        ) : (
          <div className="flex flex-col w-full max-w-4xl h-[95vh] md:h-[90vh] bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center p-4 bg-gray-200 dark:bg-gray-700">
              <h4 className="font-bold text-gray-800 dark:text-gray-100">
                Group Chat
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {typingUsers.length > 0
                  ? `${typingUsers.join(", ")} is typing...`
                  : "Online"}
              </p>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-2 bg-gray-100 dark:bg-gray-900">
  {messages.map((m, i) => {
    const isSender = m.userName === userName;

    return (
      <div
        key={i}
        className={`flex ${isSender ? "justify-end" : "justify-start"}`}
      >
        <div
          className={`rounded-2xl px-3 py-2 text-sm md:text-base max-w-[75%] md:max-w-[60%] break-words shadow-sm ${
            isSender
              ? "bg-blue-500 text-white"
              : "bg-gray-300 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          }`}
        >
          {!isSender && (
            <p className="text-xs font-semibold mb-1 opacity-70">
              {m.userName}
            </p>
          )}
          {m.msg}
        </div>
      </div>
    );
  })}
  <div ref={bottomRef} />
</div>
            {/* Input */}
      <form
  onSubmit={handleChatSubmit}
  className="flex p-3 md:p-4 bg-gray-200 dark:bg-gray-700 gap-2"
>
  <input
    type="text"
    placeholder="Type a message..."
    value={userMsg}
    onChange={(e) => {
      setUserMsg(e.target.value);
      handleTyping();
    }}
    className="flex-1 p-2 md:p-3 rounded-full border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none"
  />
  <button
    type="submit"
    className="bg-blue-500 hover:bg-blue-600 text-white px-4 md:px-6 rounded-full"
  >
    Send
  </button>
</form>
          </div>
        )}
        <ToastContainer position="top-right" autoClose={2000} />
      </div>
    
  );
};

export default App;
