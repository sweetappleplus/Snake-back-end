// @ts-nocheck
import { Op, Sequelize } from "sequelize"
import db from "../../database/models"

const resolvers = {
  Query: {
    getSupposedPreyPrice: async (parent: any, args: any, ctx: any) => {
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

      const todaySnakeAmount = await db.SnakeShop.findAll({
        attributes: [[Sequelize.fn("SUM", Sequelize.col("purchaseAmount")), "total"]],
        raw: true,
        where: {
          chainId: chainId,
          purchaseTime: {
            [Op.gte]: today,
          },
        },
      })

      const todayTotalSnakeAmount = +todaySnakeAmount[0].total

      const yesterdayData = await db.Agregated.findOne({
        where: {
          chainId,
          time: yesterday,
        },
      })

      const todayGames = await db.Game.findAll({
        attributes: [
          [Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "change_gb"],
          [Sequelize.fn("SUM", Sequelize.col("bonus_amount")), "bonus_amount"],
          [Sequelize.fn("SUM", Sequelize.col("change_tvl")), "lost_tvl"],
          [Sequelize.fn("SUM", Sequelize.col("score")), "total_score"],
        ],
        raw: true,
        where: {
          chainId: chainId,
          start_time: {
            [Op.gte]: today,
          },
        },
      })

      let todayTotalScore = todayGames[0].total_score

      if (!todayTotalScore) todayTotalScore = 0

      let totalChangeGB = todayGames[0].change_gb - todayGames[0].bonus_amount

      if (!totalChangeGB || totalChangeGB < 0) totalChangeGB = 0

      let todayLostTvl = todayGames[0].lost_tvl

      if (!todayLostTvl) todayLostTvl = 0

      const dailyRewardFund = todayTotalSnakeAmount * 0.2

      const todayDailyRewardFund = yesterdayData.dailyRewardFund

      const previousRemaindRewardFund = yesterdayData.previousRemaindRewardFund

      let remaindDailyRewardFund

      if (previousRemaindRewardFund > 0) {
        remaindDailyRewardFund = todayDailyRewardFund - totalChangeGB + previousRemaindRewardFund
      } else {
        remaindDailyRewardFund = todayDailyRewardFund - totalChangeGB
      }

      const todayPreyPrice = yesterdayData.preyPrice

      let supposedPreyPrice = 0.1

      let coefficient = 2

      let totalScore

      if (todayTotalScore === 0) {
        supposedPreyPrice = 0.1
      } else {
        totalScore = todayTotalScore * coefficient
        if (remaindDailyRewardFund > 0) {
          supposedPreyPrice = (dailyRewardFund + remaindDailyRewardFund) / totalScore
        } else {
          supposedPreyPrice = dailyRewardFund / totalScore
        }

        if (supposedPreyPrice / todayPreyPrice >= 2) {
          coefficient = 2.5
          totalScore = todayTotalScore * coefficient
          if (remaindDailyRewardFund > 0) {
            supposedPreyPrice = (dailyRewardFund + remaindDailyRewardFund) / totalScore
          } else {
            supposedPreyPrice = dailyRewardFund / totalScore
          }
        }
      }

      return [
        {
          supposedPreyPrice,
          todayPreyPrice,
          todayTotalSnakeAmount,
          dailyRewardFund,
          todayTotalScore,
          coefficient,
          totalScore,
          remaindDailyRewardFund,
          todayLostTvl,
          totalChangeGB,
        },
      ]
    },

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

      let preyPrice =  0.5;
      let totalDailyRewardFund = 0;

      if(data) {
        preyPrice = data.preyPrice;

        const todayChangeGB = await db.Game.findAll({
          attributes: [
            [Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "total"],
            [Sequelize.fn("SUM", Sequelize.col("bonus_amount")), "bonus_amount"],
          ],
          raw: true,
          where: {
            chainId: chainId,
            start_time: {
              [Op.gte]: today,
            },
          },
        })

        // console.log("todayGames", todayChangeGB[0].total)

        let totalChangeGB;


        if(todayChangeGB?.length) {
          totalChangeGB =  todayChangeGB[0].total - todayChangeGB[0].bonus_amount;
          if (data.previousRemaindRewardFund > 0) {
            totalDailyRewardFund = data.dailyRewardFund + data.previousRemaindRewardFund - totalChangeGB
          } else {
            totalDailyRewardFund = data.dailyRewardFund - totalChangeGB
          }

          if (totalDailyRewardFund <= 0) totalDailyRewardFund = 0
        }
      }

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
        attributes: [
          [Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "total"],
          [Sequelize.fn("SUM", Sequelize.col("bonus_amount")), "bonus_amount"],
        ],
        raw: true,
        where: {
          chainId: chainId,
          start_time: {
            [Op.gte]: today,
          },
        },
      })

      // console.log("todayGames", todayChangeGB[0].total)

      let totalChangeGB = todayChangeGB[0].total - todayChangeGB[0].bonus_amount

      if (!totalChangeGB || totalChangeGB < 0) totalChangeGB = 0

      const dailyRewardFund = data.dailyRewardFund

      let previousRemaindRewardFund = data.previousRemaindRewardFund

      const lostTvl = data.lostTvl

      const totalSnakeAmount = data.totalSnakeAmount

      let totalDailyRewardFund

      if (previousRemaindRewardFund > 0) {
        totalDailyRewardFund = dailyRewardFund - totalChangeGB + previousRemaindRewardFund
      } else {
        totalDailyRewardFund = dailyRewardFund - totalChangeGB
        previousRemaindRewardFund = 0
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

    getBonusBoxFund: async (parent: any, args: any, ctx: any) => {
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

      const agregatedYesterday = await db.Agregated.findOne({
        where: {
          chainId,
          time: yesterday,
        },
      })

      const yesterdayBoxes = await db.Game.findAll({
        attributes: [[Sequelize.fn("COUNT", Sequelize.col("win_box")), "count"]],
        raw: true,
        where: {
          win_box: 1,
          chainId,
          start_time: { [Op.between]: [yesterday, today] },
        },
      })

      let winBoxQuantity = +yesterdayBoxes[0].count

      if (!winBoxQuantity || winBoxQuantity < 400) winBoxQuantity = 400

      const previousRemaindBonusBoxFund = agregatedYesterday.previousRemaindBonusBoxFund

      const todayBonusAmount = await db.Game.findAll({
        attributes: [[Sequelize.fn("SUM", Sequelize.col("bonus_amount")), "total"]],
        raw: true,
        where: {
          chainId: chainId,
          start_time: {
            [Op.gte]: today,
          },
        },
      })

      let todaySpentBonus = +todayBonusAmount[0].total

      if (!todaySpentBonus) todaySpentBonus = 0

      let bonusBoxFund = agregatedYesterday.lostTvl / 2

      if (previousRemaindBonusBoxFund > 0) bonusBoxFund += previousRemaindBonusBoxFund

      const bonusBoxAmount = bonusBoxFund / winBoxQuantity

      let remaindBonusBoxFund = bonusBoxFund - todaySpentBonus

      if (remaindBonusBoxFund < 0) remaindBonusBoxFund = 0

      return [{ remaindBonusBoxFund, bonusBoxAmount, bonusBoxFund }]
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
