//@ts-nocheck
import db from "../../database/models"

const cache = {
  lastUpdate: 0,
  data: [],
}

const cacheTestnet = {
  lastUpdate: 0,
  data: [],
}

const resolvers = {
  Query: {
    getSnakeStats: async (parent: any, args: any, ctx: any) => {
      // console.log("args", args)
      const { chainId, countSnakes, filter } = args
      const date = new Date().getTime()

      const refetch = async () => {
        const snakes = await db.SnakeStat.findAll({
          // order: [["id", "DESC"]],
          where: { destroyed: false, dead: false, hatched: true, chainId },
        })

        const stats = [...getData(snakes)] // .sort((a, b) => b.time - a.time)
        if (chainId == 56) {
          cache.data = stats
          cache.lastUpdate = date
        } else {
          cacheTestnet.data = stats
          cacheTestnet.lastUpdate = date
        }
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

      if (chainId == 56) {
        if (cache.data.length) {
          const timePassedInMinutes = (date - cache.lastUpdate) / 1000 / 60
          const isUpdate = timePassedInMinutes > 30
          if (isUpdate) {
            const cached = cache.data.sort((a, b) => b[filter] - a[filter])
            await refetch()
            return cached.slice(countSnakes - 10, countSnakes)
          } else {
            return cache.data.sort((a, b) => b[filter] - a[filter]).slice(countSnakes - 10, countSnakes)
          }
        } else {
          await refetch()
          return cache.data.sort((a, b) => b[filter] - a[filter]).slice(countSnakes - 10, countSnakes)
        }
      } else {
        if (cacheTestnet.data.length) {
          const timePassedInMinutes = (date - cacheTestnet.lastUpdate) / 1000 / 60
          const isUpdate = timePassedInMinutes > 30
          if (isUpdate) {
            const cached = cacheTestnet.data.sort((a, b) => b[filter] - a[filter])
            await refetch()
            return cached.slice(countSnakes - 10, countSnakes)
          } else {
            return cacheTestnet.data.sort((a, b) => b[filter] - a[filter]).slice(countSnakes - 10, countSnakes)
          }
        } else {
          await refetch()
          return cacheTestnet.data.sort((a, b) => b[filter] - a[filter]).slice(countSnakes - 10, countSnakes)
        }
      }
    },
  },
}

export default resolvers
