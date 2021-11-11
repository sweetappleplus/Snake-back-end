// @ts-nocheck
require("dotenv").config({ path: __dirname + "/.env" })
import express, { Application } from "express"
import cors from "cors"
import { graphqlHTTP } from "express-graphql"

import schema from "./schema"
import models from "./database/models"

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
