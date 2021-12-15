// @ts-nocheck
import { Op } from "sequelize"
import db from "../../database/models"

let a = 1
const resolvers = {
    Query: {
        getGlobalArtifactStats: async (parent: any, args: any, ctx: any) => {
            a++
            return [{
                time: parseInt(new Date().getTime() / 1000),
                transactionHash: '',
                name: '',
                action: 'Increase TVL',
                snakeId: '1',
                amount: a.toString(),
            }]
        }
    }
}

export default resolvers
