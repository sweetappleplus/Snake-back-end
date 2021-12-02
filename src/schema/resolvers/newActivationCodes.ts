// @ts-nocheck
import db from "../../database/models"
import { getUpdateStakeAmountSignData, getUpdateStakeAmountNonceByUser } from "../../services/nftManagerMethods"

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
      // mutation activatePromoCode(
      //   $coupon: String!
      //   $user: String!
      //   $snake_id: String!
      // ) {
      //   activatePromoCode(coupon: $coupon, user: $user, snake_id: $snake_id) {
      //     id
      //     coupon
      //     balance
      //     user
      //     activated
      //     nonce
      //     r
      //     s
      //     v
      //     tx_done
      //   }
      // }

      const { coupon, user, snake_id } = args
      const code = await db.NewActivationCodes.findOne({
        where: { coupon },
      })

      const isUser = await db.NewActivationCodes.findOne({
        where: { user },
      })

      if (code) {
        if (isUser === null) {
          if (code.dataValues.activated === false) {
            const coupon_balance = code.dataValues.balance

            const balance = "0x" + (coupon_balance * 10 ** 18).toString(16)

            console.log("balance activate", balance)

            console.log("coupon_balance update", coupon_balance)

            const nonce = await getUpdateStakeAmountNonceByUser(user)

            const currentContractNonce = +nonce

            const sign = await getUpdateStakeAmountSignData(user, snake_id, balance, true, "0", nonce)

            const statusUpdate = await db.NewActivationCodes.update(
              {
                activated: true,
                user,
                snake_id,
                nonce: currentContractNonce,
              },
              {
                where: { coupon },
                returning: true,
                plain: true,
              }
            )
            return { statusUpdate, ...sign, ...coupon_balance }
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
      const { user } = args
      const code = await db.NewActivationCodes.findOne({
        where: { user },
      })

      if (code) {
        const tx_done = code.dataValues.tx_done
        if (!tx_done) {
          const dbNonce = code.dataValues.nonce

          const snake_id = code.dataValues.snake_id

          const activated = code.dataValues.activated

          const coupon_balance = code.dataValues.balance

          const balance = "0x" + (coupon_balance * 10 ** 18).toString(16)

          console.log("balance update", balance)

          console.log("coupon_balance update", coupon_balance)

          const coupon = code.dataValues.coupon

          const nonce = await getUpdateStakeAmountNonceByUser(user)

          const currentContractNonce = +nonce

          if (dbNonce === currentContractNonce) {
            const sign = await getUpdateStakeAmountSignData(user, snake_id, balance, true, "0", nonce)

            return { ...sign, ...coupon_balance, snake_id, coupon, user, activated }
          } else {
            const tx_made = await db.NewActivationCodes.update(
              { tx_done: true },
              {
                where: { id: code.dataValues.id },
                returning: true,
                plain: true,
              }
            )

            return { ...tx_made[1], tx_done: true }
          }
        }
        return code.dataValues
      }
      return ""
    },
  },
}

export default resolvers
