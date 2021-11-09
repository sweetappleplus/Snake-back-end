import db from "../../database/models"
import { isEmpty } from "../../utils/isEmpty"
import { isSupportChainId } from "../../utils/isSupportChainId"

const resolvers = {
  Query: {
    asset: async (parent: any, args: any, ctx: any) => {
      const asset = await db.Asset.findByPk(args.id)
      return asset
    },
    assets: async (parent: any, args: any, ctx: any) => {
      isSupportChainId(args.chainId)

      let parameter = {}
      if (args.chainId) {
        parameter = {
          where: { chainId: args.chainId },
        }
      }
      const assets = await db.Asset.findAll(parameter)

      const result = isEmpty(assets, "name")
      // console.log("result", result)

      return result
    },
  },
  Mutation: {
    createAsset: async (parent: any, args: any, ctx: any) => {
      // isSupportChainId(args.fields.chainId)

      const address = args.fields.address
      const data = await db.Asset.findAll({
        where: {
          address: address,
        },
      })
      if (data.length > 0) {
        return data[0].dataValues
      } else {
        const createAsset = await db.Asset.create({
          name: args.fields.name,
          address: args.fields.address,
          chainId: args.fields.chainId,
          fullName: args.fields.fullName,
        })
        return createAsset
      }
    },
  },
}

export default resolvers
