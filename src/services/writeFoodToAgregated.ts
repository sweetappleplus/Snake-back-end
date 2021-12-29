// @ts-nocheck
import { Sequelize, Op } from "sequelize"
import db from "../database/models"

export const writeFoodToAgregated = async () => {
  const chains = await db.SnakeShop.findAll({
    attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("chainId")), "chainId"]],
  })

  const now = new Date().getTime()

  const newDay = new Date().setUTCHours(12, 0, 0, 0)

  const dif = newDay - now

  let today

  if (dif < 0) {
    today = newDay
  } else {
    today = newDay - 86400000
  }

  const endTime = new Date(today)

  const yesterday = today - 86400000

  const startTime = new Date(yesterday)

  for (const chain of chains) {
    let totalScore = 0
    let lostTvl = 0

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
      lostTvl = lostTvl + element.dataValues.change_tvl
    })

    await db.Agregated.findOne({
      where: { chainId: chain.chainId, time: startTime },
    }).then(async (result) => {
      if (result == null) {
        await db.Agregated.create({
          chainId: chain.chainId,
          time: startTime,
          totalScore,
          lostTvl,
        })
      } else {
        await db.Agregated.update(
          {
            totalScore,
            lostTvl,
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
