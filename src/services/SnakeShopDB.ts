// @ts-nocheck
import { Sequelize, Op } from "sequelize"
import db from "../database/models"

export const writeSnakeShopToAgregated = async () => {
  const chains = await db.SnakeShop.findAll({
    attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("chainId")), "chainId"]],
  })

  for (const chain of chains) {
    const buySnakesDates = await db.SnakeShop.findAll({
      order: [["purchaseTime", "ASC"]],
      where: { chainId: chain.chainId },
    })

    let agregated = []

    buySnakesDates.forEach((element) => {
      const date = element.purchaseTime.setHours(element.purchaseTime.getHours(), 0, 0, 0)
      const a = agregated.find((item) => item.purchaseTime === date)
      if (!a) {
        agregated.push({ ...element, purchaseTime: date })
      } else {
        a.snakeAmount = +a.snakeAmount + Number(element.snakeAmount)
      }
    })

    for (const obj of agregated) {
      await db.Agregated.findOne({
        where: { chainId: chain.chainId, time: obj.purchaseTime },
      }).then(async (result) => {
        if (result == null) {
          await db.Agregated.create({
            chainId: chain.chainId,
            time: obj.purchaseTime,
            totalSnakeAmount: obj.snakeAmount,
          })
        } else {
          await db.Agregated.update(
            {
              totalSnakeAmount: obj.snakeAmount,
            },
            {
              where: {
                chainId: chain.chainId,
                time: obj.purchaseTime,
              },
            }
          )
        }
      })
    }

    const eatFoodDates = await db.Game.findAll({
      order: [["start_time", "ASC"]],
      where: { chainId: chain.chainId },
    })

    if (eatFoodDates) {
      eatFoodDates.forEach((element) => {
        const date = element.start_time.setHours(element.purchaseTime.getHours(), 0, 0, 0)
        const a = agregated.find((item) => item.start_time === date)
        if (!a) {
          agregated.push({ ...element, start_time: date })
        } else {
          a.score = +a.score + Number(element.score)
        }
      })

      for (const obj of agregated) {
        await db.Agregated.findOne({
          where: { chainId: chain.chainId, time: obj.start_time },
        }).then(async (result) => {
          if (result == null) {
            await db.Agregated.create({
              chainId: chain.chainId,
              time: obj.start_time,
              totalScore: obj.totalScore,
            })
          } else {
            await db.Agregated.update(
              {
                totalScore: obj.totalScore,
              },
              {
                where: {
                  chainId: chain.chainId,
                  time: obj.start_time,
                },
              }
            )
          }
        })
      }
    }
  }
}
