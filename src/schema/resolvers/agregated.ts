// @ts-nocheck
import { Op } from "sequelize"
import db from "../../database/models"

const resolvers = {
  Query: {
    getSnakeAmountByRange: async (parent: any, args: any, ctx: any) => {
      const snakeAmountByRange = await db.Agregated.findAll({
        include: ["chain"],
        raw: true,
        nest: true,
        where: {
          // time: { [Op.between]: [args.dayFrom, args.dayTo] },
          time: args.time,
        },
        // order: ["chainId", "time"],
      })
      return snakeAmountByRange
    },
  },

  Mutation: {
    createAgregated: async (parent: any, args: any, ctx: any) => {
      const createAgregated = await db.Agregated.create({
        ...args.fields,
      })
      return createAgregated
    },
  },
}

export default resolvers
