import db from "../../database/models"
import {checkForDifferent} from "../../utils/checkForDifferent"
import {Parameters} from "./resolver.types"
import {Op} from "sequelize"
import {isSupportChainId} from "../../utils/isSupportChainId"
import {checkError} from "../../utils/checkError"
import {GetLastId} from "../../contracts/getLastID";
import listenForTransaction from "../../contracts/listenForTransaction";
import {ApolloError} from "apollo-server-express";

const resolvers = {
    Query: {
        listTrades: async (parent: any, args: any, ctx: any) => {
            const idPerson = args.idPerson
            const idSeller = args.idSeller
            const parameters: Parameters = {
                include: [
                    "personSend",
                    "sellAsset",
                    "buyAsset",
                    {
                        model: db.Advert,
                        as: "advert",
                        include: ["sellAsset", "buyAsset"],
                    },
                ],
                order: [["id", "DESC"]],
            }

            if (idPerson) {
                isSupportChainId(args.chainId)
                parameters.where = {
                    chainId: args.chainId,
                    [Op.or]: [{idPerson: idPerson}, {idSeller: idSeller}],
                }
            }

            const trades = await db.Trade.findAll(parameters)
            return trades
        },
        getTrade: async (parent: any, args: any, ctx: any) => {

            const trade = await db.Trade.findByPk(args.id, {
                include: ["personSend", "personNotify", "sellAsset", "buyAsset"],
            })
            return trade
        },
    },
    Mutation: {
        createTrade: async (parent: any, args: any, ctx: any) => {
            const {idSellAsset, idBuyAsset} = args.fields
            const status = await listenForTransaction(args.fields.transactionHash);
            if (!status) return new ApolloError("Transaction Error");
            const id = await GetLastId();
            console.log("args.fields----", args.fields)
            //tradeCount

            const diff = checkForDifferent(idSellAsset, idBuyAsset)
            if (!diff) {
                const createTrade = await db.Trade.create({
                    id,
                    ...args.fields,
                    id_seller: args.fields.idSeller,
                    createdAt: new Date().getTime().toString(),
                })
                await db.Advert.update(
                    {
                        isArchived: true,
                    },
                    {
                        where: {
                            id: args.fields.idAdvert,
                        },
                    }
                );
                return checkError(createTrade)
            } else {
                return new Error("id assets id need be different")
            }
        },
        editTrade: async (parent: any, args: any, ctx: any) => {
            const {id} = args
            const {idSellAsset, idBuyAsset} = args.fields

            const trade = await db.Trade.findByPk(id, {
                include: ["personSend", "sellAsset", "buyAsset"],
            })

            const {idSellAsset: idSellAssetTrade, idBuyAsset: idBuyAssetTrade} = trade.dataValues
            const idAssets = [idSellAssetTrade, idBuyAssetTrade]

            let diff =
                idBuyAsset === undefined || idBuyAsset === undefined ? false : checkForDifferent(idSellAsset, idBuyAsset)
            diff = idAssets.includes(idSellAsset) ? false : idAssets.includes(idBuyAsset)

            if (!diff) {
                const newTrade = await db.Trade.update(
                    {
                        ...args.fields,
                    },
                    {
                        where: {id},
                        returning: true,
                        plain: true,
                    }
                )
                return checkError(newTrade)[1].dataValues
            } else {
                return new Error("id assets id need be different")
            }
        },
        deleteTrade: async (parent: any, args: any, ctx: any) => {
            const {id} = args
            const deleteTrade = await db.Trade.destroy({
                where: {
                    id,
                },
            })
            return checkError(deleteTrade)
        },
    },
}

export default resolvers
