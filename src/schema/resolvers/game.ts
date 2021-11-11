import { Op } from "sequelize"
import db from "../../database/models"
import { getSnakeTVL } from "../../services/nftManagerMethods"

const resolvers = {
  Query: {
    getGameState: async (parent: any, args: any, ctx: any) => {
      const { snake_id } = args

      const game = await db.Game.findAll({
        order: [["id", "DESC"]],
        where: {
          snake_id,
        },
      })

      return game[0]
    },
  },

  Mutation: {
    createGame: async (parent: any, args: any, ctx: any) => {
      const { snake_id } = args.fields
      const tvl = await getSnakeTVL(snake_id)
      const start_time = new Date()
      let score = 0

      const game = await db.Game.findAll({
        order: [["id", "DESC"]],
        where: {
          snake_id,
        },
      })

      if (!game) {
        score = tvl - args.fields.score
      } else {
        score = game[0].score - args.fields.score
      }

      const newGame = await db.Game.create({
        ...args.fields,
        start_time,
        score,
        tvl,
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

      const tvl = score

      const updateGame = await db.Game.update(
        { score, duration, tvl },
        {
          where: { id: game[0].id },
        }
      )
      return updateGame
    },
    updateConfirmed: async (parent: any, args: any, ctx: any) => {
      const { snake_id } = args.fields

      const game = await db.Game.findAll({
        order: [["id", "DESC"]],
        where: {
          snake_id,
        },
      })

      const updateGame = await db.Game.update(
        { confirmed: true },
        {
          where: { id: game[0].id },
        }
      )
      return updateGame
    },
  },
}

export default resolvers
