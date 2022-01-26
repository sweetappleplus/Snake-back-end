// @ts-nocheck
import { Sequelize, Op } from "sequelize"
import db from "../database/models"

export const writeRewardToAgregated = async () => {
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

  const twoDaysAgo = new Date(today - 86400000 * 2)

  const threeDaysAgo = new Date(today - 86400000 * 3)

  const chains = await db.SnakeShop.findAll({
    attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("chainId")), "chainId"]],
  })

  for (const chain of chains) {
    const todayData = await db.Agregated.findOne({
      where: {
        chainId: chain.chainId,
        time: yesterday,
      },
    })

    const yesterdayData = await db.Agregated.findOne({
      where: {
        chainId: chain.chainId,
        time: twoDaysAgo,
      },
    })

    const threeDaysData = await db.Agregated.findOne({
      where: {
        chainId: chain.chainId,
        time: threeDaysAgo,
      },
    })

    let yesterdayRewardFund

    if (yesterdayData.previousRemaindRewardFund > 0) {
      yesterdayRewardFund =
        yesterdayData.totalSnakeAmount * 0.2 -
        yesterdayData.totalScore * threeDaysData.preyPrice +
        yesterdayData.previousRemaindRewardFund
    } else {
      yesterdayRewardFund = yesterdayData.totalSnakeAmount * 0.2 - yesterdayData.totalScore * threeDaysData.preyPrice
    }

    // const yesterdayRewardFund = yesterdayData.totalSnakeAmount * 0.2 + yesterdayData.previousRemaindRewardFund

    const previousRemaindRewardFund = yesterdayRewardFund - todayData.totalScore * yesterdayData.preyPrice

    const dailyRewardFund = todayData.totalSnakeAmount * 0.2

    let preyPrice = 0.1

    let coefficient = 2

    let totalScore

    if (todayData.totalScore === 0) {
      preyPrice = 0.1
    } else {
      totalScore = todayData.totalScore * coefficient
      // const totalScore = todayData.totalScore
      if (previousRemaindRewardFund > 0) {
        preyPrice = (dailyRewardFund + previousRemaindRewardFund) / totalScore
      } else {
        preyPrice = dailyRewardFund / totalScore
      }

      if (preyPrice / yesterdayData.preyPrice >= 2) {
        coefficient = 2.5
        totalScore = todayData.totalScore * coefficient
        if (previousRemaindRewardFund > 0) {
          preyPrice = (dailyRewardFund + previousRemaindRewardFund) / totalScore
        } else {
          preyPrice = dailyRewardFund / totalScore
        }
      }
      if (preyPrice <= 0.2) preyPrice = 0.2
      if (preyPrice >= 0.54) preyPrice = 0.54
    }

    await db.Agregated.update(
      { dailyRewardFund, preyPrice, previousRemaindRewardFund },
      // { dailyRewardFund, previousRemaindRewardFund },
      {
        where: {
          chainId: chain.chainId,
          time: yesterday,
        },
      }
    )
  }
}
