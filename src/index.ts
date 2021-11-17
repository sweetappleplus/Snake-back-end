require("dotenv").config()
import http from "http"
import express, { Application } from "express"
import { ApolloServer, Config } from "apollo-server-express"
import cors from "cors"

import schema from "./schema"
import models from "./database/models"

const PORT = process.env.PORT || 4000

const app: Application = express()

app.use("*", cors())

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

// // @ts-nocheck
// require("dotenv").config({ path: __dirname + "/.env" })
// import express, { Application } from "express"
// import cors from "cors"
// import { graphqlHTTP } from "express-graphql"

// import schema from "./schema"
// import models from "./database/models"

// const PORT = process.env.PORT || 4000

// const app: Application = express()

// app.use(
//   "/graphql",
//   cors(),
//   graphqlHTTP({
//     schema,
//     models,
//     graphiql: true,
//   })
// )

// app.listen(PORT, () => {
//   console.log(`🚀 Server is ready at http://localhost:${PORT}/graphql`)
// })
