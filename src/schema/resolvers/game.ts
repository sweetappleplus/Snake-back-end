import { Op } from "sequelize"
import db from "../../database/models"

const resolvers = {
  Query: {
    getGameState: async (parent: any, args: any, ctx: any) => {
      const game = await db.Game.findOne({
        // include: ["snake"],
        // raw: true,
        // nest: true,
        where: {
          ...args,
        },
      })
      return game
    },
  },

  Mutation: {
    createOrUpdateGameState: async (parent: any, args: any, ctx: any) => {
      const { snake_id } = args.fields
      const start_time = new Date()
      const snake = await db.Game.findOne({
        where: {
          // ...args.fields,
          snake_id,
        },
      })
      if (!snake) {
        const newGame = await db.Game.create({ ...args.fields, start_time })
        return newGame
      } else {
        const updateGame = await db.Game.update(
          { ...args.fields, start_time },
          {
            where: { snake_id },
            // where: { ...args.fields },
          }
        )
        return updateGame
      }
    },
  },
}

export default resolvers
