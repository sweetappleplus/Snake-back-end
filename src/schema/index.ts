// @ts-nocheck
import "graphql-import-node"
import { makeExecutableSchema } from "@graphql-tools/schema"
import { defaultFieldResolver, GraphQLSchema, GraphQLScalarType, Kind } from "graphql"

import { resolvers } from "./resolvers"
import { typeDefs } from "./graphql"

import { decode } from "../utils/getToken"

const schema: GraphQLSchema = makeExecutableSchema({
  typeDefs,
  resolvers,
})

export default schema
