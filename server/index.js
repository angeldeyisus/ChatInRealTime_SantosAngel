const express = require('express');
const app = express();
const http = require('node:http');
const server = http.createServer(app);
const { Server } = require('socket.io');
const io = new Server(server);

app.get('/', (req, res,)=>{
    res.sendFile(process.cwd()+'/client/index.html');
});

//Objeto para guardar usuarios conectados: { socketId: 'NOMBRE' }
const usuarios = {};

io.on('connection', (socket)=>{
    //Al Conectarse recibiremos el nombre del usuario
    socket.on('user_connected', (username)=>{
        //Guardamos el nombre asociado al ID del socket
        usuarios[socket.id] = username;

        //Emitimos a TODOS la lista actualizada de usuarios
        io.emit('update_user_list', Object.values(usuarios));

        //Mensaje en el sistema
        io.emit('chat message', `🔵${username} ha entrado al chat`);
    });

    //Ahora enviamos el mensaje con el nombre del usuario
    socket.on('chat message', (msg)=>{
        const username = usuarios[socket.id] || 'Anonimo';
        io.emit('chat message', `${username}: ${msg}`)
    });

    //ESCRIBIENDO: Transmitir a todos MENOS al que esta escribiendo
    socket.on('typing', ()=>{
        const username = usuarios[socket.id];
        if(username){
            //Usamos socket.broadcast para enviar a todos excepto al remitente
            socket.broadcast.emit('typing', username);
        }
    });
    
    //Modificamos el disconnect para eliminar al usuario y actualizar la lista
    socket.on('disconnect', ()=>{
        const username = usuarios[socket.id];
        if(username){
            delete usuarios[socket.id]; //Borra el registro
            io.emit('update_user_list', Object.values(usuarios));
            io.emit('chat message', `🔴 ${username} ha salido del chat`)
            console.log("Un usuario se ha desconectado")
        }
    })
});

server.listen(3000, ()=>{
    console.log("Escuchando en el puerto 3000")
});