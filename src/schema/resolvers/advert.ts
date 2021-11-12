import db from "../../database/models"
import { checkForDifferent } from "../../utils/checkForDifferent"
import { checkError } from "../../utils/checkError"
import { isSupportChainId } from "../../utils/isSupportChainId"
import { isCheckUser } from "../../utils/checkIsUser"

const resolvers = {
  Query: {
    listAdverts: async (parent: any, args: any, ctx: any) => {
      isSupportChainId(args.chainId)

      const adverts = await db.Advert.findAll({
        include: ["person", "sellAsset", "buyAsset"],
        order: [["id", "DESC"]],
        where: {
          chainId: args.chainId,
        },
      })

      return adverts
    },
    myAdverts: async (parent: any, args: any, ctx: any) => {
      isSupportChainId(args.chainId)
      const isUser = await isCheckUser(
        ctx.req.headers.authorization,
        args.idUser
      )

      if (!isUser) {
        throw new Error("not user")
      }

      const adverts = await db.Advert.findAll({
        include: ["person", "sellAsset", "buyAsset"],
        order: [["id", "DESC"]],
        where: {
          idPerson: args.idUser,
          chainId: args.chainId,
        },
      })
      return adverts
    },
    getAdvert: async (parent: any, args: any, ctx: any) => {
      const advert = await db.Advert.findByPk(args.id, {
        include: ["person", "sellAsset", "buyAsset"],
      })
      return advert
    },
  },
  Mutation: {
    createAdvert: async (parent: any, args: any, ctx: any) => {
      const {
        idSellAsset,
        idBuyAsset,
        price,
        minAmount,
        maxAmount,
        idPerson,
        userTokenAddress,
        chainId,
        nft_id,
      } = args.fields
      const diff = checkForDifferent(idSellAsset, idBuyAsset)
      if (!diff) {
        const createAdvert = await db.Advert.create({
          idSellAsset,
          idBuyAsset,
          price,
          minAmount,
          maxAmount,
          idPerson,
          userTokenAddress,
          chainId,
          nft_id,
          isArchived: false,
          createdAt: new Date().getTime().toString(),
        })
        return checkError(createAdvert)
      } else {
        return new Error("Id assets need be different")
      }
    },
    editAdvert: async (parent: any, args: any, ctx: any) => {
      const { id } = args
      const {
        idSellAsset,
        idBuyAsset,
        price,
        minAmount,
        maxAmount,
        idPerson,
        userTokenAddress,
        nft_id,
      } = args.fields
      const diff = checkForDifferent(idSellAsset, idBuyAsset)
      if (!diff) {
        const newAdvert = await db.Advert.update(
          {
            idSellAsset,
            idBuyAsset,
            price,
            minAmount,
            maxAmount,
            idPerson,
            userTokenAddress,
            nft_id,
          },
          {
            where: { id },
            returning: true,
            plain: true,
          }
        )
        return checkError(newAdvert)[0].dataValues
      } else {
        return new Error("id assets need be different")
      }
    },
    deleteAdvert: async (parent: any, args: any, ctx: any) => {
      const { id, isArchived } = args
      const deleteAdvert = await db.Advert.update(
        {
          isArchived: isArchived,
        },
        {
          where: {
            id,
          },
        }
      )
      return checkError(deleteAdvert)
    },
  },
}

export default resolvers
