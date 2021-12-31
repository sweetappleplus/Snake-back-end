// @ts-nocheck
import { Op, Sequelize } from "sequelize"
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
    getRewardPrice: async (parent: any, args: any, ctx: any) => {
      const { chainId } = args

      const now = new Date().getTime()

      const newDay = new Date().setUTCHours(12, 0, 0, 0)

      const dif = newDay - now

      let today

      if (dif < 0) {
        today = newDay
      } else {
        today = newDay - 86400000
      }

      const yesterday = new Date(today - 86400000)

      const data = await db.Agregated.findOne({
        where: {
          chainId,
          time: yesterday,
        },
      })

      const preyPrice = data.preyPrice

      const todayChangeGB = await db.Game.findAll({
        attributes: [[Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "total"]],
        raw: true,
        where: {
          chainId: chainId,
          start_time: {
            [Op.gte]: today,
          },
        },
      })

      // console.log("todayGames", todayChangeGB[0].total)

      const totalChangeGB = todayChangeGB[0].total

      let totalDailyRewardFund

      if (data.previousRemaindRewardFund > 0) {
        totalDailyRewardFund = data.dailyRewardFund + data.previousRemaindRewardFund - totalChangeGB + data.lostTvl
      } else {
        totalDailyRewardFund = data.dailyRewardFund - totalChangeGB + data.lostTvl
      }

      if (totalDailyRewardFund <= 0) totalDailyRewardFund = 0

      return { preyPrice, totalDailyRewardFund }
    },
    getDailyRewardFund: async (parent: any, args: any, ctx: any) => {
      const { chainId } = args

      const now = new Date().getTime()

      const newDay = new Date().setUTCHours(12, 0, 0, 0)

      const dif = newDay - now

      let today

      if (dif < 0) {
        today = newDay
      } else {
        today = newDay - 86400000
      }

      const yesterday = new Date(today - 86400000)

      const data = await db.Agregated.findOne({
        where: {
          chainId,
          time: yesterday,
        },
      })

      const todayChangeGB = await db.Game.findAll({
        attributes: [[Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "total"]],
        raw: true,
        where: {
          chainId: chainId,
          start_time: {
            [Op.gte]: today,
          },
        },
      })

      // console.log("todayGames", todayChangeGB[0].total)

      let totalChangeGB = todayChangeGB[0].total

      if (!totalChangeGB) totalChangeGB = 0

      const dailyRewardFund = data.dailyRewardFund

      const previousRemaindRewardFund = data.previousRemaindRewardFund

      const lostTvl = data.lostTvl

      const totalSnakeAmount = data.totalSnakeAmount

      let totalDailyRewardFund

      if (previousRemaindRewardFund > 0) {
        totalDailyRewardFund = dailyRewardFund - totalChangeGB + lostTvl + previousRemaindRewardFund
      } else {
        totalDailyRewardFund = dailyRewardFund - totalChangeGB + lostTvl
      }

      if (totalDailyRewardFund <= 0) totalDailyRewardFund = 0

      return [
        {
          totalDailyRewardFund,
          totalSnakeAmount,
          dailyRewardFund,
          previousRemaindRewardFund,
          lostTvl,
          totalChangeGB,
        },
      ]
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
