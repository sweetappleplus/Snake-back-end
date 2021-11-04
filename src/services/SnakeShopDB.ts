// @ts-nocheck
import { Sequelize, Op } from "sequelize"
import db from "../database/models"

export const writeSnakeShopToAgregated = async () => {
  const chains = await db.SnakeShop.findAll({
    attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("chainId")), "chainId"]],
  })

  for (const chain of chains) {
    const dates = await db.SnakeShop.findAll({
      order: [["purchaseTime", "ASC"]],
      where: { chainId: chain.chainId },
    })

    let agregated = []

    dates.forEach((element) => {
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
  }
}
