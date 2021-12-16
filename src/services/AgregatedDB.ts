// @ts-nocheck
import { Sequelize, Op } from "sequelize"
import db from "../database/models"

export const writeRewardToAgregated = async () => {
  const today = new Date().setUTCHours(12, 0, 0, 0)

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

    let yesterdayRewardFund

    if (twoDaysAgoData.previousRemaindRewardFund > 0) {
      yesterdayRewardFund = twoDaysAgoData.totalSnakeAmount * 0.2 + twoDaysAgoData.previousRemaindRewardFund
    } else {
      yesterdayRewardFund = twoDaysAgoData.totalSnakeAmount * 0.2
    }

    // const yesterdayRewardFund = twoDaysAgoData.totalSnakeAmount * 0.2 + twoDaysAgoData.previousRemaindRewardFund

    const previousRemaindRewardFund = yesterdayRewardFund - todayData.totalScore * twoDaysAgoData.preyPrice

    // const dailyRewardFund = todayData.totalSnakeAmount * 0.2 + previousRemaindRewardFund

    const dailyRewardFund = todayData.totalSnakeAmount * 0.2

    let preyPrice = 0.1

    if (todayData.totalScore === 0) {
      preyPrice = 0.1
    } else {
      preyPrice = (dailyRewardFund + previousRemaindRewardFund) / todayData.totalScore
      if (preyPrice <= 0.1) preyPrice = 0.1
      //preyPrice = (dailyRewardFund) / todayData.totalScore
    }

    // if ((dailyRewardFund + previousRemaindRewardFund) < 0 ) dailyRewardFund = -1 * previousRemaindRewardFund + 1000 //TODO: FIX ME

    await db.Agregated.update(
      // { dailyRewardFund, preyPrice, previousRemaindRewardFund },
      { dailyRewardFund, previousRemaindRewardFund },
      {
        where: {
          chainId: chain.chainId,
          time: yesterday,
        },
      }
    )
  }
}
