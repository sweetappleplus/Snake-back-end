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
                        amount: '',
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
            const trophy = await db.TrophyArtifact.findAll({
                where: {
                ...args,
                },
            })


            const stats = [
                ...getData(filtered),
                ...trophy.map(el => {
                    return {
                        time: el.applyingTime / 1000,
                        transactionHash: el.transactionHash,
                        name: 'Trophy',
                        action: 'Draw',
                        amount: el.isWinning ? 'Win' : 'Lose',
                    }
                })
            ].sort((a,b) => a.time - b.time)
            return stats
        },
    }
}

export default resolvers
