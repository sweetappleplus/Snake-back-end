import { Op } from "sequelize"
import db from "../../database/models"

const resolvers = {
  Query: {
    getSnakeInfo: async (parent: any, args: any, ctx: any) => {
      const snake = await db.Snake.findOne({
        where: {
          ...args,
        },
      })
      return snake
    },
    listSnakes: async (parent: any, args: any, ctx: any) => {
      const snakes = await db.Snake.findAll({
        where: {
          ...args,
        },
      })
      return snakes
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
