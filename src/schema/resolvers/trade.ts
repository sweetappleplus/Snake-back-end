import db from "../../database/models"
import {checkForDifferent} from "../../utils/checkForDifferent"
import {Parameters} from "./resolver.types"
import {Op, where} from "sequelize"
import {isSupportChainId} from "../../utils/isSupportChainId"
import {checkError} from "../../utils/checkError"
import {GetLastId} from "../../contracts/getLastID";
import listenForTransaction from "../../contracts/listenForTransaction";
import {ApolloError} from "apollo-server-express";

const resolvers = {
    Query: {
        listTrades: async (parent: any, args: any, ctx: any) => {
            return await db.Trade.findAll({
                include: ["person", "sellAsset", "buyAsset"],
                where: {
                    chainId: args.chainId,
                    [Op.and] : [
                        {statusTrade: "0"}
                    ]
                }
            });
        },
        listTradesForCounterpartyOrInitiator: async (parent: any, args: any, ctx: any) => {
            const data = await db.Trade.findAll({
                include: ["person", "sellAsset", "buyAsset"],
                attributes: {exclude: ['deadline']},
                where: {
                    [Op.or]: [
                        {idPerson: args.id},
                        {idSeller: args.id}
                    ]
                }
            })
            console.log(data);
            return data;
        }
    },
    Mutation: {
        createTrade: async (parent: any, args: any, ctx: any) => {
            const {idSellAsset, idBuyAsset} = args.fields
            const status = await listenForTransaction(args.fields.transactionHash);
            if (!status) return new ApolloError("Transaction Error");
            const id = await GetLastId();
            console.log("args.fields----", args.fields)
            if (!checkForDifferent(idSellAsset, idBuyAsset)) {
                const createTrade = await db.Trade.create({
                    id,
                    ...args.fields,
                    id_seller: args.fields.idSeller,
                    createdAt: new Date().getTime().toString(),
                    statusTrade: 0
                })
                return checkError(createTrade)
            } else {
                return new Error("id assets id need be different")
            }
        },
        acceptTradeOrCancel: async(parent: any, args: any, ctx: any) => {
            const status: boolean | undefined = await listenForTransaction(args.hash);
            if(status) {
               const data =  await db.Trade.update({
                    idPerson: args.idPerson,
                    hashSuccess: args.hash,
                    statusTrade: args.mode === 0 ? '2' : '1' //(mode 0 -> cancel) (mode 1 -> accept)
                }, {
                    where: {
                        id: args.id
                    }
                })
                console.log(data, "UPDATE DATA ");

                return data
            } else return new ApolloError("Transaction Error", "0xf2");
        }
        /*        editTrade: async (parent: any, args: any, ctx: any) => {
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
                }*/
    }
}

export default resolvers
