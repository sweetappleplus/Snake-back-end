import { Op } from "sequelize"
import db from "../../database/models"

const resolvers = {
  Query: {
    listActivationCodes: async (parent: any, args: any, ctx: any) => {
      const activationCodes = await db.ActivationCodes.findAll({
        include: ["blogger"],
        raw: true,
        nest: true,
        where: {
          ...args,
        },
      })
      console.log("resolver")
      return activationCodes
    },
  },

  Mutation: {
    createActivationCodes: async (parent: any, args: any, ctx: any) => {
      const createActivationCodes = await db.ActivationCodes.create({
        ...args.fields,
      })
      return createActivationCodes
    },
  },
}

export default resolvers
