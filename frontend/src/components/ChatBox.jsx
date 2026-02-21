import React, { useState, useRef, useEffect } from "react";

const ChatBox = ({ setMessages, socket, messages, userName }) => {
  const [msg, setMsg] = useState("");
  const bottomRef = useRef();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!msg.trim()) return;

    const messageObj = {
      user: userName,
      text: msg
    };

    setMessages((prev) => [...prev, messageObj]);
    socket.current.emit("chatMessage", messageObj);

    setMsg("");
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.avatar}>G</div>
        <div>
          <h3 style={{ margin: 0 }}>Group Chat</h3>
          <small style={{ color: "#888" }}>Online</small>
        </div>
      </div>

      {/* Messages */}
      <div style={styles.chatArea}>
        {messages.map((m, index) => {
          const isMe = m.user === userName;

          return (
            <div
              key={index}
              style={{
                ...styles.messageRow,
                justifyContent: isMe ? "flex-end" : "flex-start"
              }}
            >
              {!isMe && (
                <div style={styles.userAvatar}>
                  {m.user[0].toUpperCase()}
                </div>
              )}

              <div
                style={{
                  ...styles.messageBubble,
                  background: isMe ? "#4caf50" : "white",
                  color: isMe ? "white" : "black"
                }}
              >
                {!isMe && <small style={styles.sender}>{m.user}</small>}
                <div>{m.text}</div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          placeholder="Type a message..."
          style={styles.input}
        />
        <button style={styles.button}>➤</button>
      </form>
    </div>
  );
};

export default ChatBox;

const styles = {
  container: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    background: "#e5ddd5",
    maxWidth: "600px",
    margin: "auto",
    border: "1px solid #ddd"
  },

  header: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "12px",
    background: "#075e54",
    color: "white"
  },

  avatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    background: "#25d366",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold"
  },

  chatArea: {
    flex: 1,
    overflowY: "auto",
    padding: "15px"
  },

  messageRow: {
    display: "flex",
    alignItems: "flex-end",
    marginBottom: "12px",
    gap: "8px"
  },

  userAvatar: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    background: "#ccc",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px"
  },

  messageBubble: {
    padding: "10px 14px",
    borderRadius: "12px",
    maxWidth: "70%",
    boxShadow: "0 1px 2px rgba(0,0,0,0.15)"
  },

  sender: {
    fontSize: "12px",
    color: "#555"
  },

  form: {
  display: "flex",
  justifyContent:"space-between",
  alignItems: "center",
  padding: "12px",
  borderTop: "1px solid #e0e0e0",
  background: "#fff"
},

input: {
  flex: 1,
  padding: "12px 14px",
  borderRadius: "8px",
  border: "1px solid #ddd",
  outline: "none",
  fontSize: "14px"
},

button: {
  marginLeft: "10px",
  padding: "12px 10px",
  background: "linear-gradient(135deg, #4caf50, #2e7d32)",
  color: "white",
  border: "none",
  borderRadius: "8px",
  fontWeight: "600",
  cursor: "pointer",
  transition: "all 0.2s ease",
  boxShadow: "0 3px 6px rgba(0,0,0,0.1)"
}
};