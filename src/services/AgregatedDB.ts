// @ts-nocheck
import { Sequelize, Op } from "sequelize"
import db from "../database/models"

export const writeRewardToAgregated = async () => {
  const today = new Date().setUTCHours(0, 0, 0, 0)

  const yesterday = new Date(today - 86400000)

  const twoDaysAgo = new Date(today - 86400000 * 2)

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

    const twoDaysAgoData = await db.Agregated.findOne({
      where: {
        chainId: chain.chainId,
        time: twoDaysAgo,
      },
    })

    const yesterdayRewardFund = twoDaysAgoData.totalSnakeAmount * 0.2

    const previousRemaindRewardFund = yesterdayRewardFund - todayData.totalScore * twoDaysAgoData.preyPrice

    const dailyRewardFund = todayData.totalSnakeAmount * 0.2 + previousRemaindRewardFund

    // console.log("dailyRewardFund ==", dailyRewardFund)

    const preyPrice = dailyRewardFund / todayData.totalScore

    // console.log("preyPrice ==", preyPrice)

    await db.Agregated.update(
      { dailyRewardFund, preyPrice, previousRemaindRewardFund },
      // { dailyRewardFund },
      {
        where: {
          chainId: chain.chainId,
          time: yesterday,
        },
      }
    )
  }
}
