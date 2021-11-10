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
    createGame: async (parent: any, args: any, ctx: any) => {
      const { snake_id } = args.fields
      const start_time = new Date()
      let score = 0

      const game = await db.Game.findAll({
        order: [["id", "DESC"]],
        where: {
          snake_id,
        },
      })

      if (!game) {
        score = -args.fields.score
      } else {
        score = game[0].score - args.fields.score
      }

      const newGame = await db.Game.create({
        ...args.fields,
        start_time,
        score,
      })
      return newGame
    },
    updateEndGame: async (parent: any, args: any, ctx: any) => {
      const { snake_id } = args.fields

      const game = await db.Game.findAll({
        order: [["id", "DESC"]],
        where: {
          snake_id,
        },
      })

      const endTime: any = new Date()

      const duration = endTime - game[0].start_time

      const score = game[0].score + args.fields.score

      const updateGame = await db.Game.update(
        { score, duration },
        {
          where: { id: game[0].id },
        }
      )
      return updateGame
    },
  },
}

export default resolvers
