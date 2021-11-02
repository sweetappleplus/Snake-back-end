// @ts-nocheck

import db from "../../database/models"

const resolvers = {
  Query: {
    getSnakeAmount: async (parent: any, args: any, ctx: any) => {
      const snakeAmount = await db.SnakeShop.findAll({
        where: {
          buyer: args.buyer,
          snakeType: args.snakeType,
        },
      })
      return snakeAmount
    },
  },
  Mutation: {
    createBuySnake: async (parent: any, args: any, ctx: any) => {
      const {
        blockNumber,
        transactionHash,
        snakeType,
        buyer,
        token,
        tokenAmount,
        snakeAmount,
        purchaseTime,
        chainId,
      } = args.fields
      const createBuySnake = await db.SnakeShop.create({
        blockNumber,
        transactionHash,
        snakeType,
        buyer,
        token,
        tokenAmount,
        snakeAmount,
        purchaseTime,
        chainId,
      })
      return createBuySnake
    },
  },
}

export default resolvers
