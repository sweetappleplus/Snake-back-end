// @ts-nocheck
import { Op } from "sequelize"
import db from "../../database/models"

const resolvers = {
    Query: {
        getArtifactStats: async (parent: any, args: any, ctx: any) => {
            const getData = (arr: Array<any>): Array<any> => {
                const actions = {
                    // 'ApplyMysteryBoxArtifact': '',
                    // 'ApplyDiamondArtifact': '',
                    // 'ApplyBombArtifact': '',
                    // 'ApplyMouseArtifact': '',
                    // 'ApplyShadowSnakeArtifact': '',
                    'ApplyTrophyArtifact': {
                        action: 'Apply',
                        name: 'Trophy'
                    }
                    // 'ApplyRainbowUnicornArtifact': '',
                    // 'ApplySnakeHunterArtifact': '',
                    // 'ApplySnakeCharmerArtifact': '',
                    // 'ApplySnakeTimeArtifact': ''
                }
                const res = arr.map(elem => {
                    return {
                        time: elem.timestamp / 1000,
                        transactionHash: elem.transactionHash,
                        name: actions[elem.event].name,
                        action: actions[elem.event].action,
                        amount: 0,
                    }
                })
                return res
            }
            const artifacts = await db.ArtifactEvent.findAll({
                where: {
                ...args,
                },
            })
            const filtered = artifacts.filter((elem) => elem.event === 'ApplyTrophyArtifact')
            // const trophy = await db.TrophyArtifact.findAll({
            //     where: {
            //     ...args,
            //     },
            // })


            const stats = [
                ...getData(filtered)
            ]
            return stats
        },
    }
}

export default resolvers
