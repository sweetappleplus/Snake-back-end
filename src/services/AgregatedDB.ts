// @ts-nocheck
import { Sequelize, Op } from "sequelize"
import db from "../database/models"

export const writeRewardToAgregated = async () => {
  const today = new Date().setUTCHours(0, 0, 0, 0)

  const yesterday = new Date(today - 86400000)

  const chains = await db.SnakeShop.findAll({
    attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("chainId")), "chainId"]],
  })

  for (const chain of chains) {
    const data = await db.Agregated.findOne({
      where: {
        chainId: chain.chainId,
        time: yesterday,
      },
    })

    const dailyRewardFund = data.totalSnakeAmount * 0.2

    // console.log("dailyRewardFund ==", dailyRewardFund)

    const preyPrice = dailyRewardFund / data.totalScore

    // console.log("preyPrice ==", preyPrice)


    await db.Agregated.update(
      { dailyRewardFund, preyPrice },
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
