// @ts-nocheck
import db from "../../database/models"

const resolvers = {
  Query: {
    getChain: async (parent: any, args: any, ctx: any) => {
      const chain = await db.Chain.findByPk(args.id)
      return chain
    },
  },
  Mutation: {
    createChain: async (parent: any, args: any, ctx: any) => {
      const { chainTitle } = args.fields
      const createChain = await db.Chain.create({
        chainTitle,
      })
      return createChain
    },
  },
}

export default resolvers
