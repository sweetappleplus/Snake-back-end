import db from "../../database/models"
import { sendBUSDtoBlogger, sendPromoSnakeToUser } from "../../services/sendTokens"

const resolvers = {
  Query: {
    listActivationCodes: async (parent: any, args: any, ctx: any) => {
      const activationCodes = await db.ActivationCodes.findAll({
        include: ["blogger"],
        raw: true,
        nest: true,
        where: {
          ...args,
        },
      })
      return activationCodes
    },
  },

  Mutation: {
    createActivationCodes: async (parent: any, args: any, ctx: any) => {
      const createActivationCodes = await db.ActivationCodes.create({
        ...args.fields,
      })
      return createActivationCodes
    },
    updatePromoActivationStatus: async (parent: any, args: any, ctx: any) => {
      //---------update status of code and send tokens----------------

      // mutation($activation_code: String!, $user_account: String!) {
      //   updatePromoActivationStatus(activation_code: $activation_code, user_account: $user_account) {
      //    activation_code
      //    user_account
      //    blogger_id
      //    }
      // }

      const { activation_code, user_account } = args

      let user = await db.ActivationCodes.findOne({
        where: { user_account },
      })

      if (user === null) {
        let code = await db.ActivationCodes.findOne({
          attributes: [
            ["blogger_id", "blogger_id"],
            ["activated", "activated"],
            ["type", "type"],
          ],
          where: { activation_code },
        })

        if (code !== null) {
          if (code.activated === false) {
            if (code.type === 2) {
              //-send snake to user if there is a code and it`s not activated and user hasn`t activated any code-

              sendPromoSnakeToUser((10 * 10 ** 18).toString(), user_account)

              const blogger = await db.Bloggers.findOne({ where: { id: code.blogger_id } })

              //-send tokens to blogger if there is a code and it`s not activated-

              sendBUSDtoBlogger((10 * 10 ** 18).toString(), blogger.account)

              //---------------update status of code-------------------

              const statusUpdate = await db.ActivationCodes.update(
                {
                  activated: true,
                  user_account: user_account,
                },
                {
                  where: { activation_code },
                  returning: true,
                  plain: true,
                }
              )
              return statusUpdate[1]
            } else {
              return new Error("This is not a promotional code")
            }
          } else {
            return new Error("This code is already activated")
          }
        } else {
          return new Error("No such activation code")
        }
      } else {
        return new Error("The user has already activated one code")
      }
    },
  },
}

export default resolvers
