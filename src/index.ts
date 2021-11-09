// @ts-nocheck
require("dotenv").config({ path: __dirname + "/.env" })
import express, { Application } from "express"
import cors from "cors"
import { graphqlHTTP } from "express-graphql"

import schema from "./schema"
import models from "./database/models"

// const io = require("socket.io")()
// const { initGame, gameLoop, getUpdatedVelocity } = require("./game")
// const { FRAME_RATE } = require("./const/constants")
// const { makeid } = require("./utils")
// const { getSignData } = require("./services/signUpdateTVL")

const PORT = process.env.PORT || 4000

const app: Application = express()

app.use(
  "/graphql",
  cors(),
  graphqlHTTP({
    schema,
    models,
    graphiql: true,
  })
)

app.listen(PORT, () => {
  console.log(`🚀 Server is ready at http://localhost:${PORT}/graphql`)
})

// const state = {}
// const clientRooms = {}
// let stopGame = false
// io.on("connection", (client) => {
//   // console.log(client.id)

//   client.on("keydown", handleKeydown)
//   client.on("newGame", handleNewGame)
//   client.on("joinGame", handleJoinGame)
//   client.on("exitGame", handleExitGame)

//   function handleExitGame(address, snakeId, TVL) {
//     stopGame = true
//     // const signData = getSignData(address, snakeId, TVL, "true")
//     // client.emit("getSignData", signData)
//   }

//   function handleJoinGame(roomName) {
//     const room = io.sockets.adapter.rooms[roomName]

//     let allUsers
//     if (room) {
//       allUsers = room.sockets
//     }

//     let numClients = 0
//     if (allUsers) {
//       numClients = Object.keys(allUsers).length
//     }

//     if (numClients === 0) {
//       client.emit("unknownCode")
//       return
//     } else if (numClients > 1) {
//       client.emit("tooManyPlayers")
//       return
//     }

//     clientRooms[client.id] = roomName

//     client.join(roomName)
//     client.number = 2
//     client.emit("init", 2)

//     startGameInterval(roomName)
//     client.on("disconnect", (reason) => {
//       console.log("disconnected, reason :", reason)
//       stopGame = true
//     })
//   }

//   async function handleNewGame(address, snakeId, TVL) {
//     stopGame = false
//     const signData = await getSignData(
//       "0x85b4Ce35C2e36aC6405455A3D3Ae947972864f66",
//       "1",
//       "10",
//       "false"
//     )
//     console.log(signData)
//     client.emit("getSignData", signData)
//     let roomName = makeid(5)
//     clientRooms[client.id] = roomName
//     client.emit("gameCode", roomName)

//     state[roomName] = initGame()

//     client.join(roomName)
//     client.number = 1
//     client.emit("init", 1)
//     startGameInterval(roomName)
//     client.on("disconnect", (reason) => {
//       console.log("disconnected, reason :", reason)
//       stopGame = true
//       // const signData = await getSignData(address, snakeId, TVL, "true")
//       // client.emit("getSignData", signData)
//     })
//   }

//   function handleKeydown(keyCode) {
//     const roomName = clientRooms[client.id]
//     if (!roomName) {
//       return
//     }
//     try {
//       keyCode = parseInt(keyCode)
//     } catch (e) {
//       console.error(e)
//       return
//     }

//     if (!state[roomName]) return

//     const player = state[roomName].players[client.number - 1]

//     const vel = getUpdatedVelocity(player, keyCode)

//     if (vel) {
//       try {
//         state[roomName].players[client.number - 1].vel = vel
//       } catch (err) {
//         console.log(err.message)
//       }
//     }
//   }
// })

// function startGameInterval(roomName) {
//   const intervalId = setInterval(() => {
//     const winner = gameLoop(state[roomName])

//     if (!winner && !stopGame) {
//       emitGameState(roomName, state[roomName])
//     } else if (stopGame) {
//       console.log("stop game")
//       // changeTvl(1, 1, true)
//       state[roomName] = null
//       clearInterval(intervalId)
//     } else if (winner) {
//       emitGameOver(roomName, winner)
//       state[roomName] = null
//       clearInterval(intervalId)
//     }
//   }, 1000 / FRAME_RATE)
// }

// function emitGameState(room, gameState) {
//   score = gameState.players[0].score
//   emitScore(room, score)
//   // console.log(gameState.players[1].snake.length)
//   // Send this event to everyone in the room.
//   io.sockets.in(room).emit("gameState", JSON.stringify(gameState))
// }

// function emitScore(room, score) {
//   // console.log("score :", score)
//   // Send this event to everyone in the room.
//   io.sockets.in(room).emit("score", JSON.stringify(score))
// }

// function emitGameOver(room, winner) {
//   // changeTvl(1, 1, false)
//   // const signData = getSignData(address, snakeId, TVL, "false")
//   // client.emit("getSignData", signData)
//   io.sockets.in(room).emit("gameOver", JSON.stringify({ winner }))
//   // .emit("gameOver", JSON.stringify({ winner }), JSON.stringify({ signData }))
// }

// io.listen(9000)
