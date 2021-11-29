// @ts-nocheck
import db from "../../database/models"
import { getSignUpdateStakeAmount } from "../../services/nftManagerMethods"

const resolvers = {
  Query: {
    newListActivationCodes: async (parent: any, args: any, ctx: any) => {
      const newActivationCodes = await db.NewActivationCodes.findAll({
        where: {
          ...args,
        },
      })
      return newActivationCodes
    },
  },

  Mutation: {
    activatePromoCode: async (parent: any, args: any, ctx: any) => {
      const { coupon, user, snake_id } = args.fields
      const code = await db.NewActivationCodes.findOne({
        where: { coupon },
      })

      console.log("code", code)

      const isUser = await db.NewActivationCodes.findOne({
        where: { user },
      })

      if (code === null) {
        if (!isUser) {
          if (code.activated === false) {
            const balance = code.balance
            const sign = await getSignUpdateStakeAmount(user, snake_id, "0", balance, true)

            const statusUpdate = await db.NewActivationCodes.update(
              {
                activated: true,
                user,
                snake_id,
                nonce: sign.nonce,
              },
              {
                where: { coupon },
                returning: true,
                plain: true,
              }
            )
            return { ...statusUpdate[1], ...sign, ...balance }
          } else {
            return new Error("This code is already activated")
          }
        } else {
          return new Error("The user has already activated one code")
        }
      } else {
        return new Error("No such activation code")
      }
    },
    updatePromoCodeStatus: async (parent: any, args: any, ctx: any) => {
      const { user } = args.fields
      const code = await db.NewActivationCodes.findOne({
        where: { user },
      })

      console.log("updatePromoCodeStatus", code)

      if (code) {
        if (!code.tx_made) {
          const dbNonce = code.dataValues.nonce

          const snake_id = code.dataValues.snake_id

          const balance = code.dataValues.balance

          const sign = await getSignUpdateStakeAmount(user, snake_id, "0", balance, true)

          const currentContractNonce = sign.nonce

          if (dbNonce !== currentContractNonce) {
            return { ...sign, balance, snake_id }
          } else {
            const tx_made = await db.NewActivationCodes.update(
              { tx_made: true },
              {
                where: { id: code.dataValues.id },
                returning: true,
                plain: true,
              }
            )

            return tx_made[1]
          }
        }
      }
    },
  },
}

export default resolvers
