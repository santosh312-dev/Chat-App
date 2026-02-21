import { useEffect, useRef, useState } from 'react'
import './App.css'
import Form from './components/Form'
import ChatBox from './components/ChatBox'
import { connectWS } from './connections/socketConnection'

function App() {
  const [userName, setUserName] = useState("");
  const socket = useRef(null);
  const [messages, setMessages] = useState([])

  useEffect(() => {
    if (userName) {
      socket.current = connectWS();

      socket.current.on("connect", () => {
        console.log("Connected:", socket.current.id);
        socket.current.emit("joinRoom", userName);

        socket.current.on("roomNotice", (userName) => {
          console.log(`${userName} joined the group`)
        })
      });
      socket.current.on("chatMessage", (msg) => {
        //push to existing msg
        console.log("msg", msg)
        setMessages((prev) => [...prev, msg])
      })
    }
  }, [userName]); // run when username changes

  return (
    <>
      {userName ? <ChatBox
  setMessages={setMessages}
  socket={socket}
  messages={messages}
  userName={userName}
/> : <Form setUserName={setUserName} />}


    </>
  );
}

export default App;