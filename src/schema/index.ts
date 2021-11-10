// @ts-nocheck
import "graphql-import-node"
import { makeExecutableSchema } from "@graphql-tools/schema"
import { SchemaDirectiveVisitor } from "@graphql-tools/utils"
import {
  defaultFieldResolver,
  GraphQLSchema,
  GraphQLScalarType,
  Kind,
} from "graphql"

import { resolvers } from "./resolvers"
import { typeDefs } from "./graphql"

import { decode } from "../utils/getToken"

// class AuthDirectives extends SchemaDirectiveVisitor {
//   visitObject(type: any) {
//     this.ensureFieldsWrapped(type)
//     type._requiredAuthRole = this.args.requires
//   }
//   visitFieldDefinition(field: any, details: any) {
//     this.ensureFieldsWrapped(details.objectType)
//     field._requiredAuthRole = this.args.requires
//   }
//   ensureFieldsWrapped(objectType: any) {
//     if (objectType._authFieldsWrapped) return
//     objectType._authFieldsWrapped = true

//     const fields = objectType.getFields()

//     Object.keys(fields).forEach((fieldName) => {
//       const field = fields[fieldName]
//       const { resolve = defaultFieldResolver } = field

//       field.resolve = async function (...args: any) {
//         const requiredRole =
//           field._requiredAuthRole || objectType._requiredAuthRole

//         if (!requiredRole) {
//           console.log("Haven`t role")
//         }
//         const context = args[2].req.headers.authorization
//         const token = decode(context)

//         if (token) {
//           return resolve.apply(this, args)
//         } else {
//           if (requiredRole == "USER") {
//             const e: any = new Error("Access is denied")
//             e.extensions = {
//               text: "To view the details, you need to register or log in",
//               call: `Call to ${args[3].path.key}, typename: ${args[3].path.typename}`,
//             }
//             throw e
//           } else {
//             return resolve.apply(this, args)
//           }
//         }
//       }
//     })
//   }
// }

const schema: GraphQLSchema = makeExecutableSchema({
  typeDefs,
  resolvers,
  // schemaDirectives: {
  //   auth: AuthDirectives,
  // },
})

export default schema
