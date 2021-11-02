// @ts-nocheck
import { Sequelize, Op } from "sequelize"
import db from "../database/models"

export const writeSnakeShopToAgregated = async () => {
  const dates = await db.SnakeShop.findAll({
    attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("timestamp")), "timestamp"]],
    order: [["timestamp", "ASC"]],
  })

  for (const date of dates) {
    const chains = await db.SnakeShop.findAll({
      attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("chainId")), "chainId"]],
      where: { timestamp: date.timestamp },
    })

    for (const chain of chains) {
      const totalUniqueUsers = await db.SnakeShop.findAll({
        attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("user")), "user"]],
        where: { timestamp: { [Op.lt]: date.timestamp }, chainId: chain.chainId },
      })
        .then((result) => {
          const users = result.map((event) => event.user)
          return users
        })
        .catch((err) => {
          console.error(err)
        })

      const usersPerDay = await db.SnakeShop.findAll({
        attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("user")), "user"]],
        where: {
          timestamp: date.timestamp,
          chainId: chain.chainId,
        },
      })
        .then((result) => {
          const users = result.map((event) => event.user)
          return users
        })
        .catch((err) => {
          console.error(err)
        })

      let newUsersPerDay = []

      for (let i = 0; i < usersPerDay.length; i++) {
        if (!totalUniqueUsers.includes(usersPerDay[i])) {
          newUsersPerDay.push(usersPerDay[i])
        }
      }

      await db.Agregated.findOne({
        where: { methodId: date.methodId, chainId: chain.chainId, day: date.timestamp },
      }).then(async (result) => {
        if (result == null) {
          await db.Agregated.create({
            chainId: chain.chainId,
            day: date.timestamp,
            totalUniqueUsers: totalUniqueUsers.length + newUsersPerDay.length,
            usersPerDay: usersPerDay.length,
            newUsersPerDay: newUsersPerDay.length,
          })
        } else {
          await db.Agregated.update(
            {
              totalUniqueUsers: totalUniqueUsers.length + newUsersPerDay.length,
              usersPerDay: usersPerDay.length,
              newUsersPerDay: newUsersPerDay.length,
            },
            {
              where: {
                methodId: date.methodId,
                chainId: chain.chainId,
                day: date.timestamp,
              },
            }
          )
        }
      })
    }
  }
}
