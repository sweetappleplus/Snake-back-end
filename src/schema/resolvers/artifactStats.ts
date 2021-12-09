// @ts-nocheck
import { Op } from "sequelize"
import db from "../../database/models"

const resolvers = {
    Query: {
        getArtifactStats: async (parent: any, args: any, ctx: any) => {
            const addUser = (artifacts, main) => {
                if (!main.length) return []

                const withUser = main.map(el => {
                    const { applyingTime, snakeId, blockNumber } = el.dataValues

                    const artifactEvent = artifacts.find(event => event.applyingTime === applyingTime && +event.snakeId === +snakeId && event.blockNumber === blockNumber)
                    console.log('=============', applyingTime, snakeId, blockNumber);
                    console.log('=============', el.dataValues);
                    return {...el.dataValues, user: artifactEvent?.user ? artifactEvent?.user : null}
                })
                console.log('=============', args.user);
                return withUser.filter(el => el.user === args.user)
            }
            const getData = (arr: Array<any>): Array<any> => {
                const actions = {
                    'ApplyMysteryBoxArtifact': {
                        action: 'Apply',
                        name: 'MysteryBox'
                    },
                    'ApplyDiamondArtifact': {
                        action: 'Apply',
                        name: 'Diamond'
                    },
                    'ApplyBombArtifact': {
                        action: 'Apply',
                        name: 'Bomb'
                    },
                    'ApplyMouseArtifact': {
                        action: 'Apply',
                        name: 'Mouse'
                    },
                    'ApplyShadowSnakeArtifact': {
                        action: 'Apply',
                        name: 'ShadowSnake'
                    },
                    'ApplyTrophyArtifact': {
                        action: 'Apply',
                        name: 'Trophy'
                    },
                    'ApplyRainbowUnicornArtifact': {
                        action: 'Apply',
                        name: 'RainbowUnicorn'
                    },
                    'ApplySnakeHunterArtifact': {
                        action: 'Apply',
                        name: 'SnakeHunter'
                    },
                    'ApplySnakeCharmerArtifact': {
                        action: 'Apply',
                        name: 'SnakeCharmer'
                    },
                    'ApplySnakeTimeArtifact': {
                        action: 'Apply',
                        name: 'SnakeTime'
                    },
                }
                const res = arr.map(elem => {
                    return {
                        time: elem.timestamp / 1000,
                        transactionHash: elem.transactionHash,
                        name: actions[elem.event].name,
                        action: actions[elem.event].action,
                        snakeId: elem.snakeId,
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
            const trophy = await db.TrophyArtifact.findAll({
                where: {
                ...args,
                },
            })
            const trophyPayment = await db.TrophyArtifactPayment.findAll({
                where: {
                ...args,
                },
            })
            const mysteryBox = await db.MysteryBoxArtifact.findAll(
                {
                    attributes: ['applyingTime', 'transactionHash', 'snakeId', 'blockNumber', 'prizeAmount'],
                }
            )
            const bomb = await db.BombArtifact.findAll(
                {
                    attributes: ['applyingTime', 'transactionHash', 'snakeId', 'blockNumber', 'isDestroyed', 'stakeAmount'],
                }
            )

            const filtredMysteryBox = addUser(artifacts, mysteryBox)
            const filtredBomb = addUser(artifacts, bomb)

            const stats = [
                ...getData(artifacts),
                ...trophy.map(el => {
                    return {
                        time: el.applyingTime,
                        transactionHash: '',
                        name: 'Trophy',
                        action: 'Draw',
                        snakeId: el.snakeId,
                        amount: el.isWinning ? 'Win' : 'Lose',
                    }
                }),
                ...trophyPayment.map(el => {
                    return {
                        time: el.paymentTime,
                        transactionHash: el.txHash,
                        name: 'Trophy',
                        action: 'Payment',
                        snakeId: el.snakeId,
                        amount: el.paymentAmount.toString(),
                    }
                }),
                ...filtredMysteryBox.map(el => {
                    return {
                        time: el.applyingTime,
                        transactionHash: el.transactionHash ? el.transactionHash: '',
                        name: 'MysteryBox',
                        action: 'Increase GB',
                        snakeId: el.snakeId,
                        amount: el.prizeAmount.toString(),
                    }
                }),
                ...filtredBomb.map(el => {
                    return {
                        time: el.applyingTime,
                        transactionHash: el.transactionHash ? el.transactionHash: '',
                        name: 'Bomb',
                        action: el.isDestroyed ? 'Break snake' : 'Increase TVL',
                        snakeId: el.snakeId,
                        amount: el.isDestroyed ? '' : (+el.stakeAmount / 10 ** 18).toFixed(0),
                    }
                }),
            ].sort((a,b) => b.time - a.time)
            return stats
        },
    }
}

export default resolvers
