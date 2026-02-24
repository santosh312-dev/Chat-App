import React, { useEffect, useRef, useState } from "react";
import { connectWS } from "./webSocket/ws";
import { ToastContainer, toast } from "react-toastify";

const App = () => {
  const [userName, setUserName] = useState(null);
  const [isUserRegistered, setIsUserRegistered] = useState(false);
  const socket = useRef(null);
  const [userMsg, setUserMsg] = useState("");
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState("");

  const handleRegistrationSubmit = (e) => {
    e.preventDefault();
    console.log(userName);
    if (userName) {
      setIsUserRegistered(true);
    }
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();

    if (!userMsg) return;

    const newMsg = {
      userName: userName,
      msg: userMsg,
    };

    // store locally
    setMessages((prev) => [...prev, newMsg]);

    // send to server
    socket.current.emit("chat", newMsg);

    // clear input
    setUserMsg("");
  };

  useEffect(() => {
    if (isUserRegistered) {
      socket.current = connectWS();

      socket.current.on("connect", () => {
        console.log("Connected to server");

        socket.current.emit("userName", userName);
      });

      //receiving name to display : user joined
      socket.current.on("userJoined", (name) => {
        toast(`${name} has joined the chat`);
      });

      // socket.current.on("broadcast", (bMsg) => {
      //   console.log("Broadcast msg:", bMsg);
      // });

      //receiving event typing with name of user
      socket.current.on("typing", (name) => {
  setTypingUsers((prev) => {
    if (!prev.includes(name)) {
      return [...prev, name];
    }
    return prev;
  });

  // remove user after 2 seconds
  setTimeout(() => {
    setTypingUsers((prev) => prev.filter((u) => u !== name));
  }, 2000);
});
      //receiving msg from server
      socket.current.on("chat", (incomingMsg) => {
        setMessages((prev) => [...prev, incomingMsg]);
      });

      return () => {
  socket.current.off("chat");
  socket.current.off("typing");
  socket.current.off("userJoined");
  socket.current.disconnect();
      };
    }
  }, [isUserRegistered, userName]);

  const handleKeyDown = () => {
    socket.current.emit("typing", userName);
  };
  return (
    <div>
      <ToastContainer />
      {!isUserRegistered ? (
        <form className="registration" onSubmit={handleRegistrationSubmit}>
          <p>Start Group Chat By Entering your name below</p>
          <input
            type="text"
            placeholder="Please enter your full name"
            onChange={(e) => setUserName(e.target.value)}
          />
          <button type="submit">Sign Up</button>
        </form>
      ) : (
        <div className="chatPage">
          <div className="header">
            <h4>Group Chat</h4>
            <p>Online</p>
            <p>
              {typingUsers.length && typingUsers !== userName ? (
                <span style={{ fontStyle: "italic", color: "gray" }}>
                  {typingUsers.join(",")} is typing
                </span>
              ) : (
                "No one is typing"
              )}
            </p>
          </div>
          <div className="chatBox" style={chatBoxCss}>
            {/* <div className="msg">Sample Msg</div> */}
            {messages.map((m, index) => {
              const isSender = m.userName == userName;
              return (
                <div
                  key={index}
                  className="msg"
                  style={isSender ? sender : receiver}
                >
                  <div style={isSender ? bubbleSender : bubbleReceiver}>
                    <strong>{m.userName}:</strong>
                    {m.msg}
                  </div>
                </div>
              );
            })}
          </div>
          <form className="chatTypeBox" onSubmit={handleChatSubmit}>
            <input
              type="text"
              placeholder="Enter msg to send..."
              value={userMsg}
              onChange={(e) => {
                setUserMsg(e.target.value);
                socket.current.emit("typing", userName);
              }}
            />
            <button type="submit">Send</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default App;

const chatBoxCss = {
  width: "400px",
  height: "350px",
  border: "1px solid red",
  margin: "15px 0",
  padding: "15px 7px",
  display: "flex",
  flexDirection: "column",
  gap: "15px",
};

const sender = {
  textAlign: "right",
};
const receiver = {
  textAlign: "left",
};

const bubbleSender = {
  display: "inline-block",
  background: "#4CAF50",
  color: "white",
  padding: "8px 12px",
  borderRadius: "12px",
  maxWidth: "70%",
};

const bubbleReceiver = {
  display: "inline-block",
  background: "#eee",
  padding: "8px 12px",
  borderRadius: "12px",
  maxWidth: "70%",
};
