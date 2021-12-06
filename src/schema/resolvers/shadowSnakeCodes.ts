// @ts-nocheck
import db from "../../database/models"
import {
  getSnakeStats,
  getApplyShadowSnakeSignData,
  getApplyArtifactNonceByUser,
} from "../../services/nftManagerMethods"

const resolvers = {
  Query: {
    listShadowSnakeACodes: async (parent: any, args: any, ctx: any) => {
      const shadowSnakeACodes = await db.ShadowSnakeCodes.findAll({
        where: {
          ...args,
        },
      })
      return shadowSnakeACodes
    },
  },

  Mutation: {
    activateShadowSnakeCode: async (parent: any, args: any, ctx: any) => {
      // mutation activateShadowSnakeCode(
      //   $coupon: String!
      //   $user: String!
      //   $snake_id: String!
      // ) {
      //   activateShadowSnakeCode(coupon: $coupon, user: $user, snake_id: $snake_id) {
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
      const code = await db.ShadowSnakeCodes.findOne({
        where: { coupon },
      })

      const isUser = await db.ShadowSnakeCodes.findOne({
        where: { user },
      })

      if (code) {
        if (isUser === null) {
          if (code.dataValues.activated === false) {
            const stats = await getSnakeStats(snake_id)

            const tvl = +stats.StakeAmount / 10 ** 18

            let balance

            if (tvl > 3450) {
              balance = 3450
            } else {
              balance = tvl
            }

            const stringBalance = "0x" + (balance * 10 ** 18).toString(16)

            const nonce = await getApplyArtifactNonceByUser(user)

            const currentContractNonce = +nonce

            const sign = await getApplyShadowSnakeSignData(user, snake_id, stringBalance, nonce)

            const statusUpdate = await db.ShadowSnakeCodes.update(
              {
                balance,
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
            return { statusUpdate, ...sign, balance }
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
    updateShadowSnakeCodeStatus: async (parent: any, args: any, ctx: any) => {
      const { user } = args
      const code = await db.ShadowSnakeCodes.findOne({
        where: { user },
      })

      if (code) {
        const tx_done = code.dataValues.tx_done
        if (!tx_done) {
          const dbNonce = code.dataValues.nonce

          const snake_id = code.dataValues.snake_id

          const activated = code.dataValues.activated

          const balance = code.dataValues.balance

          const stringBalance = "0x" + (balance * 10 ** 18).toString(16)

          const coupon = code.dataValues.coupon

          const nonce = await getApplyArtifactNonceByUser(user)

          const currentContractNonce = +nonce

          if (dbNonce === currentContractNonce) {
            const sign = await getApplyShadowSnakeSignData(user, snake_id, stringBalance, nonce)

            return { ...sign, balance, snake_id, coupon, user, activated }
          } else {
            const tx_made = await db.ShadowSnakeCodes.update(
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
