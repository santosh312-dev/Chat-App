import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import cors from "cors"

const app = express();

app.use(cors());

const server = createServer(app);


const io = new Server(server,{
    cors:{
        origin:"*"
    }
});

app.get('/', (req, res) => {
    res.send('<h1>Hello world</h1>');
});

const ROOM="group"
io.on('connection', (socket) => {
    console.log('a user connected', socket.id);

    socket.on("joinRoom",async (userName)=>{
        console.log(userName," is joining the group");

        await socket.join(ROOM)
        //send to all
        // io.to(ROOM).emit("roomNotice",userName);
        //broadcast
        socket.to(ROOM).emit("roomNotice",userName);
    })
    socket.on("chatMessage", (msg) => {
  socket.to(ROOM).emit("chatMessage", msg);
});
});


server.listen(4600, () => {
    console.log('server running at http://localhost:4600');
});