// @ts-nocheck
import { Sequelize, Op } from "sequelize"
import db from "../database/models"

export const writeSnakeShopToAgregated = async () => {
  const now = new Date().getTime()

  const newDay = new Date().setUTCHours(12, 0, 0, 0)

  const dif = newDay - now

  let today

  if (dif < 0) {
    today = newDay
  } else {
    today = newDay - 86400000
  }

  const yesterday = today - 86400000

  const endTime = new Date(today)

  const startTime = new Date(yesterday)

  const chains = await db.SnakeShop.findAll({
    attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("chainId")), "chainId"]],
  })

  for (const chain of chains) {
    let totalSnakeAmount = 0

    const yesterdayPurchases = await db.SnakeShop.findAll({
      where: {
        chainId: chain.chainId,
        purchaseTime: {
          [Op.gte]: startTime,
          [Op.lt]: endTime,
        },
      },
    })

    yesterdayPurchases.forEach((element) => {
      totalSnakeAmount = totalSnakeAmount + element.dataValues.purchaseAmount
    })

    await db.Agregated.findOne({
      where: { chainId: chain.chainId, time: startTime },
    }).then(async (result) => {
      if (result == null) {
        await db.Agregated.create({
          chainId: chain.chainId,
          time: startTime,
          totalSnakeAmount,
        })
      } else {
        await db.Agregated.update(
          {
            totalSnakeAmount,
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
