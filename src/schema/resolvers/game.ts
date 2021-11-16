import { Op } from "sequelize"
import db from "../../database/models"
import { getSnakeStats } from "../../services/nftManagerMethods"
import { getSignData } from "../../services/nftManagerMethods"

const resolvers = {
  Query: {
    getLastGameState: async (parent: any, args: any, ctx: any) => {
      const { snake_id, address } = args

      const game = await db.Game.findAll({
        order: [["id", "DESC"]],
        where: {
          snake_id,
        },
      })

      if (game) {
        let amount = (game[0].score * 10 ** 18).toString()
        console.log(amount)

        const signData = await getSignData(address, snake_id, amount)

        const obj = [game[0], signData]
        console.log(obj)

        return obj
      }

      console.log(game)

      return game
    },
    gamesQuantityByUserSnake: async (parent: any, args: any, ctx: any) => {
      const { address, snake_id } = args

      const games = await db.Game.findAll({
        where: {
          address,
          snake_id,
        },
      })

      console.log(games.length)

      return games.length
    },
    gamesQuantityBySnake: async (parent: any, args: any, ctx: any) => {
      const { snake_id } = args

      const games = await db.Game.findAll({
        where: {
          snake_id,
        },
      })

      console.log(games.length)

      return games.length
    },
  },

  Mutation: {
    createGame: async (parent: any, args: any, ctx: any) => {
      console.log("resolver")

      // const { snake_id } = args.fields

      const newGame = await db.Game.create({
        ...args.fields,
      })
      return newGame

      // // const game = await db.Game.findAll({
      // //   order: [["id", "DESC"]],
      // //   where: {
      // //     snake_id,
      // //   },
      // // })

      // if (!game) {
      //   const newGame = await db.Game.create({
      //     ...args.fields,
      //   })
      //   return newGame
      // } else {
      //   const updateGame = await db.Game.update(
      //     { ...args.fields },
      //     {
      //       where: { id: game[0].id },
      //     }
      //   )
      //   return updateGame
      // }
    },
    playGame: async (parent: any, args: any, ctx: any) => {
      console.log("args.fields", args.fields)

      const { snake_id } = args.fields

      console.log("snake_id", snake_id)

      // const tvl = await getSnakeStats(snake_id)
      // console.log("tvl-----------------", tvl)

      const start_time = new Date()
      let newScore = 0

      const game = await db.Game.findAll({
        order: [["id", "DESC"]],
        where: {
          snake_id,
        },
      })

      if (game.length === 0) {
        newScore = 0 - args.fields.score
      } else {
        newScore = game[0].score - args.fields.score
      }

      // const updateGame = await db.Game.update(
      //   { ...args.fields, score, start_time, tvl, confirmed: true },
      //   {
      //     where: { id: game[0].id },
      //   }
      // )
      // return updateGame

      const newGame = await db.Game.create({
        ...args.fields,
        start_time,
        score: newScore,
        // tvl,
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
