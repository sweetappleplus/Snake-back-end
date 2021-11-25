// @ts-nocheck

import db from "../../database/models"

const resolvers = {
  Query: {
    getSnakeAmount: async (parent: any, args: any, ctx: any) => {
      const snakeAmount = await db.SnakeShop.findAll({
        where: {
          buyer: args.buyer,
          typeId: args.typeId,
        },
      })
      return snakeAmount
    },
  },
  Mutation: {
    createBuySnake: async (parent: any, args: any, ctx: any) => {
      const createBuySnake = await db.SnakeShop.create({
        ...args.fields,
      })
      return createBuySnake
    },
  },
}

export default resolvers
