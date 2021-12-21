import { Op } from "sequelize"
import db from "../../database/models"

const cache = {
  lastUpdate: 0,
  data: [],
}

const resolvers = {
  Query: {
    getSnakeInfo: async (parent: any, args: any, ctx: any) => {
      const snake = await db.SnakeStat.findOne({
        where: {
          ...args,
        },
      })
      return snake
    },
    listSnakes: async (parent: any, args: any, ctx: any) => {
      const snakes = await db.SnakeStat.findAll({
        where: {
          ...args,
        },
      })
      return snakes
    },
    getSnakeStats: async (parent: any, args: any, ctx: any) => {
      const { chainId, countSnakes } = args
      const date = new Date().getTime()

      const refetch = async () => {
        const snakes = await db.SnakeStat.findAll({
          order: [["id", "DESC"]],
          where: { burned: false, chainId },
        })

        const stats = [...getData(snakes)] // .sort((a, b) => b.time - a.time)
        cache.data = stats
        cache.lastUpdate = date
      }

      const getData = (arr: Array<any>): Array<any> => {
        const res = arr.map((elem) => {
          return {
            type: elem.type,
            snake_id: elem.snake_id,
            hatching_time: elem.hatching_time,
            tvl: elem.tvl,
            game_balance: elem.game_balance,
            market_price: elem.market_price,
          }
        })
        return res
      }

      if (cache.data.length) {
        const timePassedInMinutes = (date - cache.lastUpdate) / 1000 / 60
        const isUpdate = timePassedInMinutes > 60
        if (isUpdate) {
          const cached = cache.data
          await refetch()
          return cached.slice(0, countSnakes)
        } else {
          return cache.data.slice(0, countSnakes)
        }
      } else {
        await refetch()
        return cache.data.slice(0, countSnakes)
      }
    },
  },
}

export default resolvers
