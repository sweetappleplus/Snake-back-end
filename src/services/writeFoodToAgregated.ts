// @ts-nocheck
import { Sequelize, Op } from "sequelize"
import db from "../database/models"

export const writeFoodToAgregated = async () => {
  let totalScore = 0
  const chains = await db.SnakeShop.findAll({
    attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("chainId")), "chainId"]],
  })

  const today = new Date().setUTCHours(0, 0, 0, 0)

  const endTime = new Date(today)

  const yesterday = today - 86400000

  const startTime = new Date(yesterday)

  for (const chain of chains) {
    const yesterdayGames = await db.Game.findAll({
      where: {
        chainId: chain.chainId,
        start_time: {
          [Op.gte]: startTime,
          [Op.lt]: endTime,
        },
      },
    })

    yesterdayGames.forEach((element) => {
      totalScore = totalScore + element.dataValues.score
    })

    console.log("totalScore", totalScore)

    await db.Agregated.findOne({
      where: { chainId: chain.chainId, time: startTime },
    }).then(async (result) => {
      if (result == null) {
        await db.Agregated.create({
          chainId: chain.chainId,
          time: startTime,
          totalScore,
        })
      } else {
        await db.Agregated.update(
          {
            totalScore,
          },
          {
            where: {
              chainId: chain.chainId,
              time: startTime,
            },
          }
        )
      }
    })
  }
}
