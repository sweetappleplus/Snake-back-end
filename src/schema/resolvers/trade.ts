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
                    [Op.and]: [
                        {statusTrade: "0"}
                    ],
                },
                order: [
                    ['id', 'DESC'],
                ],
            });
        },
        listTradesForCounterpartyOrInitiator: async (parent: any, args: any, ctx: any) => {
            return await db.Trade.findAll({
                include: ["person", "sellAsset", "buyAsset"],
                attributes: {exclude: ['deadline']},
                where: {
                    [Op.or]: [
                        {idPerson: args.id},
                        {idSeller: args.id}
                    ],
                },
                order: [
                    ['id', 'DESC'],
                ]
            })
        }
    }
}

export default resolvers
