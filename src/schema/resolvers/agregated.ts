// @ts-nocheck
import { Op } from "sequelize"
import db from "../../database/models"

const resolvers = {
  Query: {
    getUsersDayInfo: async (parent: any, args: any, ctx: any) => {
      const usersDayInfo = await db.Agregated.findAll({
        include: ["chain"],
        raw: true,
        nest: true,
        where: {
          ...args,
        },
      })
      return usersDayInfo
    },
    getInfoByRange: async (parent: any, args: any, ctx: any) => {
      const usersByRange = await db.Agregated.findAll({
        include: ["chain"],
        raw: true,
        nest: true,
        where: {
          day: { [Op.between]: [args.dayFrom, args.dayTo] },
        },
        order: ["chainId", "day"],
      })
      return usersByRange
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
