import { Op } from "sequelize"
import db from "../../database/models"

const resolvers = {
  Query: {
    getSnake: async (parent: any, args: any, ctx: any) => {
      const snake = await db.Snake.findOne({
        raw: true,
        nest: true,
        where: {
          ...args,
        },
      })
      return snake
    },
  },

  Mutation: {
    createOrUpdateSnake: async (parent: any, args: any, ctx: any) => {
      const { snake_id } = args
      const snake = await db.Snake.findOne({
        where: {
          snake_id,
        },
      })
      if (!snake) {
        const newSnake = await db.Game.create({ ...args.fields })
        return newSnake
      } else {
        const updateSnake = await db.Game.update({ ...args.fields, where: { snake_id } })
        return updateSnake
      }
    },
  },
}

export default resolvers
