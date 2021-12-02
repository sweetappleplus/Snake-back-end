require("dotenv").config()
import http from "http"
import express, { Application } from "express"
import { ApolloServer, Config } from "apollo-server-express"
import cors from "cors"

import schema from "./schema"
import models from "./database/models"

const PORT = process.env.PORT || 4000

const app: Application = express()

// app.use(
//   "*",
//   cors({
//     origin: [
//       "https://app.cryptosnake.game/*",
//       "https://dapp.cryptosnake.game/*",
//       "https://cryptosnake-fe.herokuapp.com/*",
//       "https://cryptosnake-fe2.herokuapp.com/*",
//       "https://devtechb.herokuapp.com/*",
//       "https://snake-game-socket-dev.herokuapp.com/",
//       "https://snake-game-socket-be.herokuapp.com/",
//       "https://snake-game-socket-2.herokuapp.com/",
//       process.env.DEV_ORIGIN,
//     ],
//   })
// )

let allowedOrigins = [
  "https://app.cryptosnake.game/*",
  "https://dapp.cryptosnake.game/*",
  "https://cryptosnake-fe.herokuapp.com/*",
  "https://cryptosnake-fe2.herokuapp.com/*",
  "https://devtechb.herokuapp.com/*",
  "https://snake-game-socket-dev.herokuapp.com/",
  "https://snake-game-socket-be.herokuapp.com/",
  "https://snake-game-socket-2.herokuapp.com/",
  process.env.DEV_ORIGIN,
]
app.use(
  "*",
  cors({
    origin: function (origin, callback) {
      // allow requests with no origin
      // (like mobile apps or curl requests)
      if (!origin) return callback(null, true)
      if (allowedOrigins.indexOf(origin) === -1) {
        var msg = "The CORS policy for this site does not " + "allow access from the specified Origin."
        return callback(new Error(msg), false)
      }
      return callback(null, true)
    },
  })
)

const config: Config = {
  schema: schema,
  context: ({ req }) => ({ req, models }),
  subscriptions: {
    path: "/graphql",
    onConnect: (connectionParams: any, webSocket) => {
      console.log("connectionParams", connectionParams)
      // if (connectionParams.token) {
      //   console.log('token')
      //   return true;
      // }

      // throw new Error('Missing auth token!');
    },
    onDisconnect: () => {
      console.log("disconected")
    },
  },
  introspection: false,
  playground: false,
}

const server: ApolloServer = new ApolloServer(config)

server.applyMiddleware({
  app,
  path: "/graphql",
})

const httpServer = http.createServer(app)
server.installSubscriptionHandlers(httpServer)

httpServer.listen(PORT, () => {
  console.log(`🚀 Server readys at http://localhost:${PORT}/graphql`)
  console.log(`🚀 Subscriptions ready at ws://localhost:${PORT}/graphql`)
})
