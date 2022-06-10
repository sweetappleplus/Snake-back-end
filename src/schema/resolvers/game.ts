//@ts-nocheck
import {checkServerIdentity} from "tls";

require("dotenv").config()
import { Sequelize, Op } from "sequelize"
import db from "../../database/models"
import {
  getSnakeStats,
  getSignData,
  getApplyGameResultsNonce,
  getApplyGameResultsNonceBySnakeId,
  updateSnakeLock,
  updateUserBlock,
  destroyUserSnake,
} from "../../services/nftManagerMethods/nftManagerMethods"
import {
  getApplyMultipleGameResultsNonces,
  getSignDataMultipleGameResults,
} from "../../services/nftManagerMethods/applyMultipleGameResults"
import { getCurrentSnakeOwner } from "../../services/nftManagerMethods/snakeNftMethods"
import { isCheckUser } from "../../utils/checkIsUser"
import { startGameMessage, endGameMessage, bonusBoxWinMessage, bonusBoxLooseMessage } from "../../services/telegramBot"

const whiteList = [1323, 3434, 4190, 4230, 4200, 4228, 4222, 4219, 4225, 4210, 4215, 4216, 1318, 4197]

const resolvers = {
  Query: {
    getLastGameState: async (parent: any, args: any, ctx: any) => {
      const { address, snake_id, chainId } = args

      const game = await db.Game.findAll({
        order: [["id", "DESC"]],
        where: {
          address,
          chainId,
        },
      })

      if (game[0]) {
        if (game[0].dataValues.confirmed === 0) {
          const currentSnakeOwner = await getCurrentSnakeOwner(snake_id)

          if (currentSnakeOwner.toLowerCase() === address.toLowerCase()) {
            const gameBalanceAmount = "0x" + (game[0].dataValues.change_game_balance * 10 ** 18).toString(16)

            const snake_id = game[0].dataValues.snake_id

            const tvlAmount = "0x" + (game[0].dataValues.change_tvl * 10 ** 18).toString(16)

            const nonce = await getApplyGameResultsNonce(address)

            const currentContractNonce = +nonce

            const dbNonce = game[0]?.dataValues?.nonce

            console.log("lastGameNonce from DB ", dbNonce, " from contract ", currentContractNonce)

            if (dbNonce === currentContractNonce) {
              const signData = await getSignData(address, snake_id, tvlAmount, gameBalanceAmount, nonce)

              let newObj = { ...signData, gameBalanceAmount, tvlAmount, snake_id }

              const obj = [game[0].dataValues, newObj]

              return obj
            } else {
              await db.Game.update(
                { confirmed: 1 },
                {
                  where: { id: game[0].dataValues.id },
                }
              )

              return []
            }
          } else {
            await db.Game.update(
              { confirmed: 2 },
              {
                where: { id: game[0].dataValues.id },
              }
            )

            return []
          }
        } else {
          return [game[0].dataValues]
        }
      }
      return []
    },

    getUnsavedGames: async (parent: any, args: any, ctx: any) => {
      const { address, chainId } = args

      const games = await db.Game.findAll({
        attributes: [
          "snake_id",
          [Sequelize.fn("COUNT", Sequelize.col("snake_id")), "games"],
          [Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "sum_change_gb"],
          [Sequelize.fn("SUM", Sequelize.col("change_tvl")), "lost_tvl"],
          [Sequelize.fn("SUM", Sequelize.col("win_box")), "win_box"],
          [Sequelize.fn("SUM", Sequelize.col("bonus_amount")), "bonus_amount"],
          "nonce",
        ],
        group: ["snake_id", "nonce"],
        raw: true,
        where: {
          address,
          chainId,
          confirmed: 0,
        },
      })

      if (games.length > 0) {
        const nonce = await getApplyMultipleGameResultsNonces(address)

        const currentContractNonce = +nonce

        const dbNonce = games[0].nonce

        if (dbNonce !== currentContractNonce) {
          await db.Game.update(
            { confirmed: 1 },
            {
              where: {
                address,
                chainId,
                confirmed: 0,
              },
            }
          )

          return []
        }
      }

      return games
    },

    checkPreviousUnsavedGames: async (parent: any, args: any, ctx: any) => {
      const { address, chainId } = args

      const now = new Date().getTime()

      const newDay = new Date().setUTCHours(12, 0, 0, 0)

      const dif = newDay - now

      let today

      if (dif < 0) {
        today = newDay
      } else {
        today = newDay - 86400000
      }

      const games = await db.Game.findAll({
        attributes: [
          "snake_id",
          [Sequelize.fn("COUNT", Sequelize.col("snake_id")), "games"],
          [Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "sum_change_gb"],
          [Sequelize.fn("SUM", Sequelize.col("change_tvl")), "lost_tvl"],
          [Sequelize.fn("SUM", Sequelize.col("win_box")), "win_box"],
          [Sequelize.fn("SUM", Sequelize.col("bonus_amount")), "bonus_amount"],
        ],
        group: ["snake_id"],
        raw: true,
        where: {
          address,
          chainId,
          confirmed: 0,
          start_time: { [Op.lt]: today },
        },
      })

      return games
    },

    checkPreviousUnsavedGamesBySnake: async (parent: any, args: any, ctx: any) => {
      const { snake_id, chainId } = args

      const now = new Date().getTime()

      const newDay = new Date().setUTCHours(12, 0, 0, 0)

      const dif = newDay - now

      let today

      if (dif < 0) {
        today = newDay
      } else {
        today = newDay - 86400000
      }

      const games = await db.Game.findAll({
        order: [["id", "DESC"]],
        where: {
          snake_id,
          chainId,
          confirmed: 0,
          start_time: { [Op.gte]: today },
        },
      })

      return games
    },

    gamesQuantityByUserSnake: async (parent: any, args: any, ctx: any) => {
      const { address, snake_id, chainId } = args

      const now = new Date().getTime()

      const newDay = new Date().setUTCHours(12, 0, 0, 0)

      const dif = newDay - now

      let startDay

      if (dif < 0) {
        startDay = newDay
      } else {
        startDay = newDay - 86400000
      }

      const dailyGames = await db.Game.findAll({
        //TODO: use count
        where: {
          address,
          snake_id,
          chainId,
          start_time: { [Op.gte]: startDay },
        },
      })

      const dailyGamesPlayed = dailyGames.length

      const totalGames = await db.Game.findAll({
        //TODO: use count
        where: {
          address,
          snake_id,
          chainId,
        },
      })

      const totalGamesPlayed = totalGames.length

      return { address, snake_id, dailyGamesPlayed, totalGamesPlayed }
    },

    gamesQuantityBySnake: async (parent: any, args: any, ctx: any) => {
      const { snake_id, chainId } = args

      const now = new Date().getTime()

      const newDay = new Date().setUTCHours(12, 0, 0, 0)

      const dif = newDay - now

      let startDay

      if (dif < 0) {
        startDay = newDay
      } else {
        startDay = newDay - 86400000
      }

      const dailyGames = await db.Game.findAll({
        where: {
          snake_id,
          chainId,
          start_time: { [Op.gte]: startDay },
        },
      })

      const dailyGamesPlayed = dailyGames.length

      const totalGames = await db.Game.findAll({
        where: {
          snake_id,
          chainId,
        },
      })

      const totalGamesPlayed = totalGames.length

      const gp5 = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 17,
          applying_time: {
            [Op.gte]: startDay,
          },
        },
      })

      const gp10 = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 18,
          applying_time: {
            [Op.gte]: startDay,
          },
        },
      })

      let extraGames = 0

      if (gp5 !== null) extraGames = 5
      if (gp10 !== null) extraGames = 10

      return { snake_id, dailyGamesPlayed, totalGamesPlayed, extraGames }
    },

    getSnakeTVL: async (parent: any, args: any, ctx: any) => {
      const { snake_id, chainId } = args

      const previousGame = await db.Game.findAll({
        order: [["id", "DESC"]],
        raw: true,
        where: {
          snake_id,
          chainId,
        },
      })

      let tvl

      if (!previousGame[0]) {
        const stats = await getSnakeStats(snake_id)
        tvl = stats.StakeAmount / 10 ** 18
      } else {
        tvl = previousGame[0].tvl
      }

      // const snake = await db.SnakeShop.findOne({
      //   where: {
      //     eggId: snake_id,
      //     chainId,
      //   },
      // })

      // const snakeType = snake.typeId

      // let nominalTvl
      // let oldTvl

      // switch (snakeType) {
      //   case 1:
      //     nominalTvl = 11000
      //     oldTvl = 2200
      //     break
      //   case 2:
      //     nominalTvl = 50000
      //     oldTvl = 10000
      //     break
      //   case 3:
      //     nominalTvl = 500000
      //     oldTvl = 100000
      //     break
      //   case 4:
      //     nominalTvl = 2500000
      //     oldTvl = 500000
      //     break
      //   case 5:
      //     nominalTvl = 490
      //     oldTvl = 99
      //     break
      // }

      // let tvl = nominalTvl

      // const newSnakesId = process.env.NEW_SNAKE_ID

      // if (+snake_id < +newSnakesId) tvl = oldTvl

      return { tvl }
    },

    getTop5Snakes: async (parent: any, args: any, ctx: any) => {
      const { chainId, day } = args

      const now = new Date().getTime()

      const newDay = new Date().setUTCHours(12, 0, 0, 0)

      const dif = newDay - now

      let startTime

      let endTime

      if (day === "yesterday") {
        if (dif < 0) {
          startTime = newDay - 86400000
          endTime = newDay
        } else {
          startTime = newDay - 86400000 * 2
          endTime = newDay - 86400000
        }
      } else {
        if (dif < 0) {
          startTime = newDay
          endTime = newDay + 86400000
        } else {
          startTime = newDay - 86400000
          endTime = newDay
        }
      }

      const topSnakes = await db.Game.findAll({
        // attributes: [[Sequelize.fn("SUM", Sequelize.col("score")), "score"], "snake_id"],
        attributes: [
          "snake_id",
          [Sequelize.fn("SUM", Sequelize.col("score")), "sum_score"],
          [Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "sum_change_gb"],
          [Sequelize.fn("SUM", Sequelize.col("change_tvl")), "lost_tvl"],
        ],
        order: [[Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "DESC"]],
        raw: true,
        where: {
          chainId,
          start_time: { [Op.between]: [startTime, endTime] },
          rejection: 0,
        },
        group: ["snake_id"],
        limit: 5,
      })

      // console.log("snakes", topSnakes)

      return topSnakes
    },
  },

  Mutation: {
    createGame: async (parent: any, args: any, ctx: any) => {
      const { snake_id, idUser, chainId, address } = args.fields

      const now = new Date().getTime()

      const newDay = new Date().setUTCHours(12, 0, 0, 0)

      const dif = newDay - now

      let today

      if (dif < 0) {
        today = newDay
      } else {
        today = newDay - 86400000
      }

      const yesterday = new Date(today - 86400000)

      const data = await db.Agregated.findOne({
        where: {
          chainId,
          time: yesterday,
        },
      })

      const todayChangeGB = await db.Game.findAll({
        attributes: [
          [Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "total"],
          [Sequelize.fn("SUM", Sequelize.col("bonus_amount")), "bonus_amount"],
        ],
        raw: true,
        where: {
          chainId: chainId,
          start_time: {
            [Op.gte]: today,
          },
        },
      })

      // console.log("todayGames", todayChangeGB[0].total)

      const totalChangeGB = todayChangeGB[0].total - todayChangeGB[0].bonus_amount

      let totalDailyRewardFund

      if (data.previousRemaindRewardFund > 0) {
        totalDailyRewardFund = data.dailyRewardFund + data.previousRemaindRewardFund - totalChangeGB
      } else {
        totalDailyRewardFund = data.dailyRewardFund - totalChangeGB
      }

      const hackedGamesAccount = await db.Game.findAll({
        attributes: [[Sequelize.fn("COUNT", Sequelize.col("rejection")), "rejection"]],
        raw: true,
        where: {
          chainId: chainId,
          address,
          [Op.or]: [{ rejection: 1 }, { rejection: 5 }],
        },
      })

      const hackedGamesSnake = await db.Game.findAll({
        attributes: [[Sequelize.fn("COUNT", Sequelize.col("rejection")), "rejection"]],
        raw: true,
        where: {
          chainId: chainId,
          snake_id,
          [Op.or]: [{ rejection: 1 }, { rejection: 5 }],
        },
      })

      const hackerAccount = +hackedGamesAccount[0].rejection

      const hackerSnake = +hackedGamesSnake[0].rejection

      if (totalDailyRewardFund <= 0 || hackerAccount >= 3 || hackerSnake >= 3) {
        return new Error("There is no remaind daily reward fund for today")
      } else {
        if (idUser == null) {
          return new Error("Sign message in wallet")
        } else {
          const isCheckedUser = await isCheckUser(ctx.req.headers.authorization, idUser)

          if (!isCheckedUser) {
            return new Error("Not authenticated")
          } else {
            const previousUnsavedGames = await db.Game.findAll({
              raw: true,
              where: {
                address,
                chainId,
                confirmed: 0,
                start_time: { [Op.lt]: today },
              },
            })

            if (previousUnsavedGames.length > 0) {
              return new Error("You have to save the games from the previous period")
            } else {
              const start_time = new Date()

              const previousGame = await db.Game.findAll({
                order: [["id", "DESC"]],
                raw: true,
                where: {
                  snake_id,
                  chainId,
                },
              })

              const todayUnsavedGames = await db.Game.findAll({
                order: [["id", "DESC"]],
                where: {
                  snake_id,
                  chainId,
                  confirmed: 0,
                  start_time: { [Op.gte]: today },
                },
              })

              const dailyGamesPlayed = todayUnsavedGames.length

              let tvl
              let game_balance

              // console.log(previousGame[0])

              if (!previousGame[0] || dailyGamesPlayed === 0) {
                const stats = await getSnakeStats(snake_id)
                tvl = stats.StakeAmount / 10 ** 18
                game_balance = stats.GameBalance / 10 ** 18
              } else {
                tvl = previousGame[0].tvl
                game_balance = previousGame[0].game_balance
              }

              const nonce = await getApplyMultipleGameResultsNonces(address)

              // console.log("createGame nonce", nonce)

              const currentContractNonce = +nonce

              if (chainId === 56 && !whiteList.includes(+snake_id))
                startGameMessage(snake_id, start_time, tvl, game_balance)

              const newGame = await db.Game.create({
                ...args.fields,
                start_time,
                game_balance,
                tvl,
                nonce: currentContractNonce,
              })
              return newGame
            }
          }
        }
      }
    },

    updateScore: async (parent: any, args: any, ctx: any) => {
      const { snake_id, idUser, chainId, address } = args.fields

      const now = new Date().getTime()

      const newDay = new Date().setUTCHours(12, 0, 0, 0)

      const dif = newDay - now

      let today

      if (dif < 0) {
        today = newDay
      } else {
        today = newDay - 86400000
      }

      const yesterday = new Date(today - 86400000)

      const data = await db.Agregated.findOne({
        where: {
          chainId,
          time: yesterday,
        },
      })

      const todayChangeGB = await db.Game.findAll({
        attributes: [
          [Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "total"],
          [Sequelize.fn("SUM", Sequelize.col("bonus_amount")), "bonus_amount"],
        ],
        raw: true,
        where: {
          chainId: chainId,
          start_time: {
            [Op.gte]: today,
          },
        },
      })

      // console.log("todayGames", todayChangeGB[0].total)

      const totalChangeGB = todayChangeGB[0].total - todayChangeGB[0].bonus_amount

      let totalDailyRewardFund

      if (data.previousRemaindRewardFund > 0) {
        totalDailyRewardFund = data.dailyRewardFund + data.previousRemaindRewardFund - totalChangeGB
      } else {
        totalDailyRewardFund = data.dailyRewardFund - totalChangeGB
      }

      const hackedGamesAccount = await db.Game.findAll({
        attributes: [[Sequelize.fn("COUNT", Sequelize.col("rejection")), "rejection"]],
        raw: true,
        where: {
          chainId: chainId,
          address,
          [Op.or]: [{ rejection: 1 }, { rejection: 5 }],
        },
      })

      const hackedGamesSnake = await db.Game.findAll({
        attributes: [[Sequelize.fn("COUNT", Sequelize.col("rejection")), "rejection"]],
        raw: true,
        where: {
          chainId: chainId,
          snake_id,
          [Op.or]: [{ rejection: 1 }, { rejection: 5 }],
        },
      })

      const hackerAccount = +hackedGamesAccount[0].rejection

      const hackerSnake = +hackedGamesSnake[0].rejection

      if (totalDailyRewardFund <= 0 || hackerAccount >= 3 || hackerSnake >= 3) {
        return new Error("There is no remaind daily reward fund for today")
      } else {
        if (idUser == null) {
          return new Error("Sign message in wallet")
        } else {
          const isCheckedUser = await isCheckUser(ctx.req.headers.authorization, idUser)

          if (!isCheckedUser) {
            throw new Error("Not authenticated")
          } else {
            const previousUnsavedGames = await db.Game.findAll({
              raw: true,
              where: {
                address,
                chainId,
                confirmed: 0,
                start_time: { [Op.lt]: today },
              },
            })

            if (previousUnsavedGames.length > 0) {
              return new Error("You have to save the games from the previous period")
            } else {
              const todayGames = await db.Game.findAll({
                order: [["id", "DESC"]],
                where: {
                  snake_id,
                  chainId,
                  start_time: { [Op.gte]: today },
                },
              })

              const dailyGamesPlayed = todayGames.length

              const gp5 = await db.GameArtifact.findOne({
                attributes: ["name"],
                raw: true,
                where: {
                  chainId,
                  snake_id,
                  artifact_id: 17,
                  applying_time: {
                    [Op.gte]: today,
                  },
                },
              })

              const gp10 = await db.GameArtifact.findOne({
                attributes: ["name"],
                raw: true,
                where: {
                  chainId,
                  snake_id,
                  artifact_id: 18,
                  applying_time: {
                    [Op.gte]: today,
                  },
                },
              })

              let extraGames = 0

              if (gp5 !== null) extraGames = 5
              if (gp10 !== null) extraGames = 10

              const snake = await db.SnakeShop.findOne({
                where: {
                  eggId: snake_id,
                  chainId,
                },
              })

              const snakeType = snake.typeId

              let nominalTvl
              let sessionTime
              let gamesQuantityLimit

              switch (snakeType) {
                case 1:
                  nominalTvl = 11000
                  sessionTime = 900000 * 1.2
                  gamesQuantityLimit = 5
                  break
                case 2:
                  nominalTvl = 50000
                  sessionTime = 1800000 * 1.2
                  gamesQuantityLimit = 5
                  break
                case 3:
                  nominalTvl = 500000
                  sessionTime = 1800000 * 1.2
                  gamesQuantityLimit = 7
                  break
                case 4:
                  nominalTvl = 2500000
                  sessionTime = 3600000 * 1.2
                  gamesQuantityLimit = 10
                  break
                case 5:
                  nominalTvl = 2200
                  sessionTime = 600000 * 1.2
                  gamesQuantityLimit = 3
                  break
              }

              const game = await db.Game.findAll({
                order: [["id", "DESC"]],
                where: {
                  snake_id,
                  chainId,
                },
              })

              const endTime: any = new Date()

              const duration = endTime - game[0].dataValues.start_time

              if (duration <= sessionTime) {
                if (dailyGamesPlayed <= gamesQuantityLimit + extraGames) {
                  const score = game[0].dataValues.score + 1

                  const updateGame = await db.Game.update(
                    { score, duration },
                    {
                      where: { id: game[0].dataValues.id },
                    }
                  )

                  return updateGame
                } else {
                  await db.Game.update(
                    { score: 0, duration, change_game_balance: 0, rejection: 2 },
                    {
                      where: { id: todayGames[0].dataValues.id },
                    }
                  )

                  return new Error("It`s not good to hack games. You have already played maximum games for today!)))")
                }
              } else {
                // await updateSnakeLock(snake_id, 2000000000)
                await updateUserBlock(address)
                await db.Game.update(
                  { score: 0, duration, change_game_balance: 0, rejection: 5 },
                  {
                    where: { id: todayGames[0].dataValues.id },
                  }
                )

                return new Error("You have exceeded session duration!")
              }
            }
          }
        }
      }
    },

    updateBomb: async (parent: any, args: any, ctx: any) => {
      const { snake_id, idUser, chainId, address } = args.fields

      const now = new Date().getTime()

      const newDay = new Date().setUTCHours(12, 0, 0, 0)

      const dif = newDay - now

      let today

      if (dif < 0) {
        today = newDay
      } else {
        today = newDay - 86400000
      }

      const yesterday = new Date(today - 86400000)

      const data = await db.Agregated.findOne({
        where: {
          chainId,
          time: yesterday,
        },
      })

      const todayChangeGB = await db.Game.findAll({
        attributes: [
          [Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "total"],
          [Sequelize.fn("SUM", Sequelize.col("bonus_amount")), "bonus_amount"],
        ],
        raw: true,
        where: {
          chainId: chainId,
          start_time: {
            [Op.gte]: today,
          },
        },
      })

      // console.log("todayGames", todayChangeGB[0].total)

      const totalChangeGB = todayChangeGB[0].total - todayChangeGB[0].bonus_amount

      let totalDailyRewardFund

      if (data.previousRemaindRewardFund > 0) {
        totalDailyRewardFund = data.dailyRewardFund + data.previousRemaindRewardFund - totalChangeGB
      } else {
        totalDailyRewardFund = data.dailyRewardFund - totalChangeGB
      }

      const hackedGamesAccount = await db.Game.findAll({
        attributes: [[Sequelize.fn("COUNT", Sequelize.col("rejection")), "rejection"]],
        raw: true,
        where: {
          chainId: chainId,
          address,
          [Op.or]: [{ rejection: 1 }, { rejection: 5 }],
        },
      })

      const hackedGamesSnake = await db.Game.findAll({
        attributes: [[Sequelize.fn("COUNT", Sequelize.col("rejection")), "rejection"]],
        raw: true,
        where: {
          chainId: chainId,
          snake_id,
          [Op.or]: [{ rejection: 1 }, { rejection: 5 }],
        },
      })

      const hackerAccount = +hackedGamesAccount[0].rejection

      const hackerSnake = +hackedGamesSnake[0].rejection

      if (totalDailyRewardFund <= 0 || hackerAccount >= 3 || hackerSnake >= 3) {
        return new Error("There is no remaind daily reward fund for today")
      } else {
        if (idUser == null) {
          return new Error("Sign message in wallet")
        } else {
          const isCheckedUser = await isCheckUser(ctx.req.headers.authorization, idUser)

          if (!isCheckedUser) {
            throw new Error("Not authenticated")
          } else {
            const previousUnsavedGames = await db.Game.findAll({
              raw: true,
              where: {
                address,
                chainId,
                confirmed: 0,
                start_time: { [Op.lt]: today },
              },
            })

            if (previousUnsavedGames.length > 0) {
              return new Error("You have to save the games from the previous period")
            } else {
              const game = await db.Game.findAll({
                order: [["id", "DESC"]],
                where: {
                  snake_id,
                  chainId,
                },
              })

              const endTime: any = new Date()

              const duration = endTime - game[0].dataValues.start_time

              let score = game[0].dataValues.score - 10

              if (score < 0) score = 0

              const updateGame = await db.Game.update(
                { score, duration },
                {
                  where: { id: game[0].dataValues.id },
                }
              )

              return updateGame
            }
          }
        }
      }
    },

    updateGameOver: async (parent: any, args: any, ctx: any) => {
      const { snake_id, chainId, idUser, address } = args.fields

      const now = new Date().getTime()

      const newDay = new Date().setUTCHours(12, 0, 0, 0)

      const dif = newDay - now

      let today

      if (dif < 0) {
        today = newDay
      } else {
        today = newDay - 86400000
      }

      const yesterday = new Date(today - 86400000)

      const yesterdayData = await db.Agregated.findOne({
        where: {
          chainId,
          time: yesterday,
        },
      })

      const todayChangeGB = await db.Game.findAll({
        attributes: [
          [Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "total"],
          [Sequelize.fn("SUM", Sequelize.col("bonus_amount")), "bonus_amount"],
        ],
        raw: true,
        where: {
          chainId: chainId,
          start_time: {
            [Op.gte]: today,
          },
        },
      })

      // console.log("todayGames", todayChangeGB[0].total)

      const totalChangeGB = todayChangeGB[0].total - todayChangeGB[0].bonus_amount

      let totalDailyRewardFund

      if (yesterdayData.previousRemaindRewardFund > 0) {
        totalDailyRewardFund = yesterdayData.dailyRewardFund + yesterdayData.previousRemaindRewardFund - totalChangeGB
      } else {
        totalDailyRewardFund = yesterdayData.dailyRewardFund - totalChangeGB
      }

      const hackedGamesAccount = await db.Game.findAll({
        attributes: [[Sequelize.fn("COUNT", Sequelize.col("rejection")), "rejection"]],
        raw: true,
        where: {
          chainId: chainId,
          address,
          [Op.or]: [{ rejection: 1 }, { rejection: 5 }],
        },
      })

      const hackedGamesSnake = await db.Game.findAll({
        attributes: [[Sequelize.fn("COUNT", Sequelize.col("rejection")), "rejection"]],
        raw: true,
        where: {
          chainId: chainId,
          snake_id,
          [Op.or]: [{ rejection: 1 }, { rejection: 5 }],
        },
      })

      const hackerAccount = +hackedGamesAccount[0].rejection

      const hackerSnake = +hackedGamesSnake[0].rejection

      if (totalDailyRewardFund <= 0 || hackerAccount >= 3 || hackerSnake >= 3) {
        return new Error("There is no remaind daily reward fund for today")
      } else {
        if (idUser == null) {
          return new Error("Sign message in wallet")
        } else {
          const isCheckedUser = await isCheckUser(ctx.req.headers.authorization, idUser)

          if (!isCheckedUser) {
            throw new Error("Not authenticated")
          } else {
            const previousUnsavedGames = await db.Game.findAll({
              raw: true,
              where: {
                address,
                chainId,
                confirmed: 0,
                start_time: { [Op.lt]: today },
              },
            })

            if (previousUnsavedGames.length > 0) {
              return new Error("You have to save the games from the previous period")
            } else {
              const todayGames = await db.Game.findAll({
                order: [["id", "DESC"]],
                where: {
                  snake_id,
                  chainId,
                  start_time: { [Op.gte]: today },
                },
              })

              const dailyGamesPlayed = todayGames.length

              const gp5 = await db.GameArtifact.findOne({
                attributes: ["name"],
                raw: true,
                where: {
                  chainId,
                  snake_id,
                  artifact_id: 17,
                  applying_time: {
                    [Op.gte]: today,
                  },
                },
              })

              const gp10 = await db.GameArtifact.findOne({
                attributes: ["name"],
                raw: true,
                where: {
                  chainId,
                  snake_id,
                  artifact_id: 18,
                  applying_time: {
                    [Op.gte]: today,
                  },
                },
              })

              let extraGames = 0

              if (gp5 !== null) extraGames = 5
              if (gp10 !== null) extraGames = 10

              const snake = await db.SnakeShop.findOne({
                where: {
                  eggId: snake_id,
                  chainId,
                },
              })

              const snakeType = snake.typeId

              let nominalTvl
              let oldTvl
              let sessionTime
              let gamesQuantityLimit

              switch (snakeType) {
                case 1:
                  nominalTvl = 11000
                  oldTvl = 2200
                  sessionTime = 900000 * 1.2
                  gamesQuantityLimit = 5
                  break
                case 2:
                  nominalTvl = 50000
                  oldTvl = 10000
                  sessionTime = 1800000 * 1.2
                  gamesQuantityLimit = 5
                  break
                case 3:
                  nominalTvl = 500000
                  oldTvl = 100000
                  sessionTime = 1800000 * 1.2
                  gamesQuantityLimit = 7
                  break
                case 4:
                  nominalTvl = 2500000
                  oldTvl = 500000
                  sessionTime = 3600000 * 1.2
                  gamesQuantityLimit = 10
                  break
                case 5:
                  nominalTvl = 495
                  oldTvl = 99
                  sessionTime = 600000 * 1.2
                  gamesQuantityLimit = 3
                  break
              }

              const game = await db.Game.findAll({
                order: [["id", "DESC"]],
                where: {
                  snake_id,
                  chainId,
                },
              })
              const endTime: any = new Date()

              const duration = endTime - game[0].dataValues.start_time

              const decryptedScore = parseInt("0x" + args.fields.score) / 11451

              const received_score = decryptedScore

              if (duration <= sessionTime) {
                if (dailyGamesPlayed <= gamesQuantityLimit + extraGames) {
                  // let preyPrice = yesterdayData.preyPrice

                  const newSnakesId = process.env.NEW_SNAKE_ID

                  // if (snakeType === 5 && +snake_id > +newSnakesId) preyPrice = preyPrice * 0.25

                  const burger = await db.GameArtifact.findOne({
                    raw: true,
                    where: {
                      chainId,
                      snake_id,
                      artifact_id: 16,
                      applying_time: {
                        [Op.gte]: today,
                      },
                    },
                  })

                  // if (burger !== null) preyPrice = preyPrice * 2

                  const deaths = game[0].dataValues.death

                  let percent = 0.01

                  if (snakeType === 5) {
                    if (deaths <= 10) {
                      percent = 0.05 + deaths * 0.005
                    } else {
                      percent = 0.1
                    }
                  }

                  // const startTvl = game[0].dataValues.tvl + game[0].dataValues.change_tvl

                  let startTvl = nominalTvl

                  if (+snake_id < +newSnakesId) startTvl = oldTvl

                  console.log('startTvl', startTvl);
                  console.log('percent', percent);
                  let startPercent = startTvl * percent
                  let tvlPercent = game[0].dataValues.tvl * percent;

                  console.log('game[0].dataValues.tvl', game[0].dataValues.tvl);
                  console.log('startPercent', startPercent);
                  console.log('tvlPercent', tvlPercent);
                  console.log('tvlPercent < startPercent', tvlPercent < startPercent);

                  if(tvlPercent < startPercent) {
                    tvlPercent = startPercent;
                  }

                  console.log('tvlPercent', tvlPercent);

                  const scaleArmor = await db.GameArtifact.findOne({
                    raw: true,
                    where: {
                      chainId,
                      snake_id,
                      artifact_id: 13,
                      applying_time: {
                        [Op.gte]: today,
                      },
                    },
                  })

                  if (scaleArmor !== null) tvlPercent = tvlPercent * 0.5

                  const score = game[0].dataValues.score

                  if (received_score !== 0) {
                    if ((received_score - score) / received_score > 0.1) {
                      // await updateSnakeLock(snake_id, 2000000000)
                      // await updateUserBlock(address)
                      await db.Game.update(
                        { rejection: 1 },
                        {
                          where: { id: game[0].dataValues.id },
                        }
                      )
                    }
                  }

                  // const change_game_balance = score * preyPrice

                  const change_tvl = game[0].dataValues.change_tvl + tvlPercent

                  const tvl = game[0].dataValues.tvl - tvlPercent

                  const death = game[0].dataValues.death + 1

                  const updateGame = await db.Game.update(
                    { change_tvl, tvl, change_game_balance: 0, duration, received_score: 0, death },
                    {
                      where: { id: game[0].dataValues.id },
                    }
                  )

                  return updateGame
                } else {
                  await db.Game.update(
                    { score: 0, duration, change_game_balance: 0, received_score, rejection: 2 },
                    {
                      where: { id: todayGames[0].dataValues.id },
                    }
                  )

                  return new Error("It`s not good to hack games. You have already played maximum games for today!)))")
                }
              } else {
                // await updateSnakeLock(snake_id, 2000000000)
                await updateUserBlock(address)
                await db.Game.update(
                  { score: 0, duration, change_game_balance: 0, received_score, rejection: 5 },
                  {
                    where: { id: todayGames[0].dataValues.id },
                  }
                )

                return new Error("You have exceeded session duration!")
              }
            }
          }
        }
      }
    },

    updateEndGame: async (parent: any, args: any, ctx: any) => {
      const { snake_id, chainId, idUser, address } = args.fields

      const now = new Date().getTime()

      const newDay = new Date().setUTCHours(12, 0, 0, 0)

      const dif = newDay - now

      let today

      if (dif < 0) {
        today = newDay
      } else {
        today = newDay - 86400000
      }

      const yesterday = new Date(today - 86400000)

      const yesterdayData = await db.Agregated.findOne({
        where: {
          chainId,
          time: yesterday,
        },
      })

      const todayChangeGB = await db.Game.findAll({
        attributes: [
          [Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "total"],
          [Sequelize.fn("SUM", Sequelize.col("bonus_amount")), "bonus_amount"],
        ],
        raw: true,
        where: {
          chainId: chainId,
          start_time: {
            [Op.gte]: today,
          },
        },
      })

      const totalChangeGB = todayChangeGB[0].total - todayChangeGB[0].bonus_amount

      let totalDailyRewardFund

      if (yesterdayData.previousRemaindRewardFund > 0) {
        totalDailyRewardFund = yesterdayData.dailyRewardFund + yesterdayData.previousRemaindRewardFund - totalChangeGB
      } else {
        totalDailyRewardFund = yesterdayData.dailyRewardFund - totalChangeGB
      }

      const hackedGamesAccount = await db.Game.findAll({
        attributes: [[Sequelize.fn("COUNT", Sequelize.col("rejection")), "rejection"]],
        raw: true,
        where: {
          chainId: chainId,
          address,
          [Op.or]: [{ rejection: 1 }, { rejection: 5 }],
        },
      })

      const hackedGamesSnake = await db.Game.findAll({
        attributes: [[Sequelize.fn("COUNT", Sequelize.col("rejection")), "rejection"]],
        raw: true,
        where: {
          chainId: chainId,
          snake_id,
          [Op.or]: [{ rejection: 1 }, { rejection: 5 }],
        },
      })

      const hackerAccount = +hackedGamesAccount[0].rejection

      const hackerSnake = +hackedGamesSnake[0].rejection

      if (totalDailyRewardFund <= 0 || hackerAccount >= 3 || hackerSnake >= 3) {
        return new Error("There is no remaind daily reward fund for today")
      } else {
        if (idUser == null) {
          return new Error("Sign message in wallet")
        } else {
          const isCheckedUser = await isCheckUser(ctx.req.headers.authorization, idUser)

          if (!isCheckedUser) {
            return new Error("Not authenticated")
          } else {
            const previousUnsavedGames = await db.Game.findAll({
              raw: true,
              where: {
                address,
                chainId,
                confirmed: 0,
                start_time: { [Op.lt]: today },
              },
            })

            if (previousUnsavedGames.length > 0) {
              return new Error("You have to save the games from the previous period")
            } else {
              const todayGames = await db.Game.findAll({
                order: [["id", "DESC"]],
                where: {
                  snake_id,
                  chainId,
                  start_time: { [Op.gte]: today },
                },
              })

              const dailyGamesPlayed = todayGames.length

              const gp5 = await db.GameArtifact.findOne({
                attributes: ["name"],
                raw: true,
                where: {
                  chainId,
                  snake_id,
                  artifact_id: 17,
                  applying_time: {
                    [Op.gte]: today,
                  },
                },
              })

              const gp10 = await db.GameArtifact.findOne({
                attributes: ["name"],
                raw: true,
                where: {
                  chainId,
                  snake_id,
                  artifact_id: 18,
                  applying_time: {
                    [Op.gte]: today,
                  },
                },
              })

              let extraGames = 0

              if (gp5 !== null) extraGames = 5
              if (gp10 !== null) extraGames = 10

              const snake = await db.SnakeShop.findOne({
                where: {
                  eggId: snake_id,
                  chainId,
                },
              })

              const snakeType = snake.typeId

              let nominalTvl
              let sessionTime
              let gamesQuantityLimit

              switch (snakeType) {
                case 1:
                  nominalTvl = 11000
                  sessionTime = 900000 * 1.2
                  gamesQuantityLimit = 5
                  break
                case 2:
                  nominalTvl = 50000
                  sessionTime = 1800000 * 1.2
                  gamesQuantityLimit = 5
                  break
                case 3:
                  nominalTvl = 500000
                  sessionTime = 1800000 * 1.2
                  gamesQuantityLimit = 7
                  break
                case 4:
                  nominalTvl = 2500000
                  sessionTime = 3600000 * 1.2
                  gamesQuantityLimit = 10
                  break
                case 5:
                  nominalTvl = 2200
                  sessionTime = 600000 * 1.2
                  gamesQuantityLimit = 3
                  break
              }

              const game = await db.Game.findAll({
                order: [["id", "DESC"]],
                where: {
                  snake_id,
                  chainId,
                },
              })

              const endTime: any = new Date()

              const duration = endTime - game[0].dataValues.start_time

              const decryptedScore = parseInt("0x" + args.fields.score) / 11451

              const received_score = decryptedScore

              if (duration <= sessionTime) {
                if (dailyGamesPlayed <= gamesQuantityLimit + extraGames) {
                  let preyPrice = yesterdayData.preyPrice

                  const newSnakesId = process.env.NEW_SNAKE_ID

                  if (snakeType === 5 && +snake_id > +newSnakesId) preyPrice = yesterdayData.preyPrice * 0.25

                  const burger = await db.GameArtifact.findOne({
                    raw: true,
                    where: {
                      chainId,
                      snake_id,
                      artifact_id: 16,
                      applying_time: {
                        [Op.gte]: today,
                      },
                    },
                  })

                  if (burger !== null) preyPrice = yesterdayData.preyPrice * 2

                  const deaths = game[0].dataValues.death

                  const score = game[0].dataValues.score

                  if (received_score !== 0) {
                    if ((received_score - score) / received_score > 0.1) {
                      // await updateSnakeLock(snake_id, 2000000000)
                      // await updateUserBlock(address)
                      await db.Game.update(
                        { rejection: 1 },
                        {
                          where: { id: game[0].dataValues.id },
                        }
                      )
                    }
                  }

                  const change_game_balance = score * preyPrice

                  const game_balance = game[0].dataValues.game_balance + change_game_balance

                  const change_tvl = game[0].dataValues.change_tvl

                  if (chainId === 56 && !whiteList.includes(+snake_id))
                    endGameMessage(snake_id, endTime, change_game_balance, change_tvl, deaths)

                  const updateGame = await db.Game.update(
                    { duration, change_game_balance, game_balance, received_score },
                    {
                      where: { id: game[0].dataValues.id },
                    }
                  )

                  return updateGame
                } else {
                  await db.Game.update(
                    { score: 0, duration, change_game_balance: 0, received_score, rejection: 2 },
                    {
                      where: { id: todayGames[0].dataValues.id },
                    }
                  )

                  return new Error("It`s not good to hack games. You have already played maximum games for today!)))")
                }
              } else {
                // await updateSnakeLock(snake_id, 2000000000)
                await updateUserBlock(address)
                await db.Game.update(
                  { score: 0, duration, change_game_balance: 0, received_score, rejection: 5 },
                  {
                    where: { id: todayGames[0].dataValues.id },
                  }
                )

                return new Error("You have exceeded session duration!")
              }
            }
          }
        }
      }
    },

    updateEndSnakeGame: async (parent: any, args: any, ctx: any) => {
      const { snake_id, chainId, idUser, address } = args.fields

      if (idUser == null) {
        return new Error("Sign message in wallet")
      } else {
        const isCheckedUser = await isCheckUser(ctx.req.headers.authorization, idUser)

        if (!isCheckedUser) {
          return new Error("Not authenticated")
        } else {
          const game = await db.Game.findAll({
            order: [["id", "DESC"]],
            where: {
              snake_id,
              chainId,
            },
          })

          const endTime: any = new Date()

          const duration = endTime - game[0].dataValues.start_time

          const decryptedScore = parseInt("0x" + args.fields.score) / 11451

          const received_score = decryptedScore

          const score = 0

          const change_game_balance = 0

          await destroyUserSnake(snake_id)

          if (chainId === 56) deadSnakeMessage(snake_id, endTime)

          const updateGame = await db.Game.update(
            { duration, change_game_balance, score, received_score, confirmed: 3 },
            {
              where: { id: game[0].dataValues.id },
            }
          )

          return [updateGame]
        }
      }
    },

    updateBonusBox: async (parent: any, args: any, ctx: any) => {
      const { snake_id, chainId, idUser, address } = args.fields

      const now = new Date().getTime()

      const newDay = new Date().setUTCHours(12, 0, 0, 0)

      const dif = newDay - now

      let today

      if (dif < 0) {
        today = newDay
      } else {
        today = newDay - 86400000
      }

      const yesterday = new Date(today - 86400000)

      const yesterdayData = await db.Agregated.findOne({
        where: {
          chainId,
          time: yesterday,
        },
      })

      const todayChangeGB = await db.Game.findAll({
        attributes: [
          [Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "total"],
          [Sequelize.fn("SUM", Sequelize.col("bonus_amount")), "bonus_amount"],
        ],
        raw: true,
        where: {
          chainId: chainId,
          start_time: {
            [Op.gte]: today,
          },
        },
      })

      // console.log("todayGames", todayChangeGB[0].total)

      const totalChangeGB = todayChangeGB[0].total - todayChangeGB[0].bonus_amount

      let totalDailyRewardFund

      if (yesterdayData.previousRemaindRewardFund > 0) {
        totalDailyRewardFund = yesterdayData.dailyRewardFund + yesterdayData.previousRemaindRewardFund - totalChangeGB
      } else {
        totalDailyRewardFund = yesterdayData.dailyRewardFund - totalChangeGB
      }

      const hackedGamesAccount = await db.Game.findAll({
        attributes: [[Sequelize.fn("COUNT", Sequelize.col("rejection")), "rejection"]],
        raw: true,
        where: {
          chainId: chainId,
          address,
          [Op.or]: [{ rejection: 1 }, { rejection: 5 }],
        },
      })

      const hackedGamesSnake = await db.Game.findAll({
        attributes: [[Sequelize.fn("COUNT", Sequelize.col("rejection")), "rejection"]],
        raw: true,
        where: {
          chainId: chainId,
          snake_id,
          [Op.or]: [{ rejection: 1 }, { rejection: 5 }],
        },
      })

      const hackerAccount = +hackedGamesAccount[0].rejection

      const hackerSnake = +hackedGamesSnake[0].rejection

      if (totalDailyRewardFund <= 0 || hackerAccount >= 3 || hackerSnake >= 3) {
        return new Error("There is no remaind daily reward fund for today")
      } else {
        if (idUser == null) {
          return new Error("Sign message in wallet")
        } else {
          const isCheckedUser = await isCheckUser(ctx.req.headers.authorization, idUser)

          if (!isCheckedUser) {
            return new Error("Not authenticated")
          } else {
            const previousUnsavedGames = await db.Game.findAll({
              raw: true,
              where: {
                address,
                chainId,
                confirmed: 0,
                start_time: { [Op.lt]: today },
              },
            })

            if (previousUnsavedGames.length > 0) {
              return new Error("You have to save the games from previous period")
            } else {
              const todayGames = await db.Game.findAll({
                order: [["id", "DESC"]],
                where: {
                  snake_id,
                  chainId,
                  start_time: { [Op.gte]: today },
                },
              })

              const dailyGamesPlayed = todayGames.length

              const yesterdayBoxes = await db.Game.findAll({
                attributes: [
                  [Sequelize.fn("COUNT", Sequelize.col("win_box")), "count"],
                  // [Sequelize.fn("SUM", Sequelize.col("bonus_amount")), "total"],
                ],
                raw: true,
                where: {
                  win_box: 1,
                  chainId,
                  start_time: { [Op.between]: [yesterday, today] },
                },
              })

              let winBoxQuantity = +yesterdayBoxes[0].count

              if (!winBoxQuantity || winBoxQuantity < 400) winBoxQuantity = 400

              const previousRemaindBonusBoxFund = yesterdayData.previousRemaindBonusBoxFund

              let bonusBoxFund = yesterdayData.lostTvl

              if (previousRemaindBonusBoxFund > 0) bonusBoxFund += previousRemaindBonusBoxFund

              const todayBonusAmount = await db.Game.findAll({
                attributes: [[Sequelize.fn("SUM", Sequelize.col("bonus_amount")), "total"]],
                raw: true,
                where: {
                  chainId: chainId,
                  start_time: {
                    [Op.gte]: today,
                  },
                },
              })

              const gp5 = await db.GameArtifact.findOne({
                attributes: ["name"],
                raw: true,
                where: {
                  chainId,
                  snake_id,
                  artifact_id: 17,
                  applying_time: {
                    [Op.gte]: today,
                  },
                },
              })

              const gp10 = await db.GameArtifact.findOne({
                attributes: ["name"],
                raw: true,
                where: {
                  chainId,
                  snake_id,
                  artifact_id: 18,
                  applying_time: {
                    [Op.gte]: today,
                  },
                },
              })

              let extraGames = 0

              if (gp5 !== null) extraGames = 5
              if (gp10 !== null) extraGames = 10

              const spentTodayBonus = +todayBonusAmount[0].total

              const snake = await db.SnakeShop.findOne({
                where: {
                  eggId: snake_id,
                  chainId,
                },
              })

              const snakeType = snake.typeId

              let nominalTvl
              let sessionTime
              let gamesQuantityLimit

              switch (snakeType) {
                case 1:
                  nominalTvl = 11000
                  sessionTime = 900000 * 1.2
                  gamesQuantityLimit = 5
                  break
                case 2:
                  nominalTvl = 50000
                  sessionTime = 1800000 * 1.2
                  gamesQuantityLimit = 5
                  break
                case 3:
                  nominalTvl = 500000
                  sessionTime = 1800000 * 1.2
                  gamesQuantityLimit = 7
                  break
                case 4:
                  nominalTvl = 2500000
                  sessionTime = 3600000 * 1.2
                  gamesQuantityLimit = 10
                  break
                case 5:
                  nominalTvl = 2200
                  sessionTime = 600000 * 1.2
                  gamesQuantityLimit = 3
                  break
              }

              const game = await db.Game.findAll({
                order: [["id", "DESC"]],
                where: {
                  snake_id,
                  chainId,
                },
              })

              const endTime: any = new Date()

              const duration = endTime - game[0].dataValues.start_time

              const decryptedScore = parseInt("0x" + args.fields.score) / 11451

              const received_score = decryptedScore

              if (duration <= sessionTime) {
                if (dailyGamesPlayed <= gamesQuantityLimit + extraGames) {
                  let preyPrice = yesterdayData.preyPrice

                  const newSnakesId = process.env.NEW_SNAKE_ID

                  if (snakeType === 5 && +snake_id > +newSnakesId) preyPrice = yesterdayData.preyPrice * 0.25

                  const burger = await db.GameArtifact.findOne({
                    raw: true,
                    where: {
                      chainId,
                      snake_id,
                      artifact_id: 16,
                      applying_time: {
                        [Op.gte]: today,
                      },
                    },
                  })

                  if (burger !== null) preyPrice = preyPrice * 2

                  const score = game[0].dataValues.score

                  if (received_score !== 0) {
                    if ((received_score - score) / received_score > 0.1) {
                      // await updateSnakeLock(snake_id, 2000000000)
                      // await updateUserBlock(address)
                      await db.Game.update(
                        { rejection: 1 },
                        {
                          where: { id: game[0].dataValues.id },
                        }
                      )
                    }
                  }

                  let change_game_balance = score * preyPrice

                  const deaths = game[0].dataValues.death

                  const change_tvl = game[0].dataValues.change_tvl

                  const tvlAmount = "0x" + (change_tvl * 10 ** 18).toString(16)

                  let win_box = 0

                  let bonus_amount = 0

                  if (bonusBoxFund - spentTodayBonus > 0) {
                    const realTvl = game[0].dataValues.tvl

                    const precision = 1000000

                    let k

                    if (nominalTvl > realTvl) {
                      k = (precision * realTvl) / (2 * nominalTvl)
                    } else if (realTvl > nominalTvl && realTvl / nominalTvl < 2.1) {
                      k = precision * 0.55
                    } else {
                      k = (precision * (realTvl - nominalTvl)) / realTvl
                    }

                    function randomInteger(min, max) {
                      // случайное число от min до max
                      let rand = min + Math.random() * (max - min)
                      return Math.floor(rand)
                    }

                    const rangeVariant = randomInteger(0, precision)

                    if (rangeVariant < k) win_box = 1

                    if (win_box === 1) {
                      bonus_amount = bonusBoxFund / winBoxQuantity
                      change_game_balance = change_game_balance + bonus_amount

                      if (chainId === 56 && !whiteList.includes(+snake_id))
                        bonusBoxWinMessage(snake_id, endTime, change_game_balance, change_tvl, deaths)
                    } else {
                      change_game_balance = 0

                      if (chainId === 56 && !whiteList.includes(+snake_id))
                        bonusBoxLooseMessage(snake_id, endTime, change_tvl, deaths)
                    }
                  } else {
                    win_box = 2
                  }

                  const game_balance = game[0].dataValues.game_balance + change_game_balance

                  const gameBalanceAmount = "0x" + (change_game_balance * 10 ** 18).toString(16)

                  const updateGame = await db.Game.update(
                    { duration, change_game_balance, game_balance, received_score, win_box, bonus_amount },
                    {
                      where: { id: game[0].dataValues.id },
                    }
                  )

                  const box_result = { gameBalanceAmount, tvlAmount, win_box, bonus_amount }

                  const obj = [updateGame, box_result]
                  return obj
                } else {
                  await db.Game.update(
                    { score: 0, duration, change_game_balance: 0, received_score, rejection: 2 },
                    {
                      where: { id: todayGames[0].dataValues.id },
                    }
                  )

                  return new Error("It`s not good to hack games. You have already played maximum games for today!)))")
                }
              } else {
                // await updateSnakeLock(snake_id, 2000000000)
                await updateUserBlock(address)
                await db.Game.update(
                  { score: 0, duration, change_game_balance: 0, received_score, rejection: 5 },
                  {
                    where: { id: todayGames[0].dataValues.id },
                  }
                )

                return new Error("You have exceeded session duration!")
              }
            }
          }
        }
      }
    },

    updateConfirmed: async (parent: any, args: any, ctx: any) => {
      const { chainId, idUser, address } = args.fields

      if (idUser == null) {
        return new Error("Sign message in wallet")
      } else {
        const isCheckedUser = await isCheckUser(ctx.req.headers.authorization, idUser)

        if (!isCheckedUser) {
          return new Error("Not authenticated")
        } else {
          const updateGames = await db.Game.update(
            { confirmed: 1 },
            {
              where: {
                address,
                chainId,
                confirmed: 0,
              },
            }
          )
          return updateGames
        }
      }
    },

    updateOwnerConfirmed: async (parent: any, args: any, ctx: any) => {
      const { address, snake_id, chainId } = args.fields

      const game = await db.Game.findAll({
        order: [["id", "DESC"]],
        where: {
          address,
          snake_id,
          chainId,
        },
      })

      const updateGame = await db.Game.update(
        { confirmed: 2 },
        {
          where: { id: game[0].dataValues.id },
        }
      )
      return updateGame
    },

    updateGameHash: async (parent: any, args: any, ctx: any) => {
      const { address, chainId, idUser, hash } = args.fields

      if (idUser == null) {
        return new Error("Sign message in wallet")
      } else {
        const isCheckedUser = await isCheckUser(ctx.req.headers.authorization, idUser)

        if (!isCheckedUser) {
          return new Error("Not authenticated")
        } else {
          const updateHash = await db.Game.update(
            { hash },
            {
              where: {
                address,
                chainId,
                confirmed: 0,
              },
            }
          )
          return updateHash
        }
      }
    },

    saveGames: async (parent: any, args: any, ctx: any) => {
      const { chainId, idUser, address } = args.fields

      if (idUser == null) {
        return new Error("Sign message in wallet")
      } else {
        const isCheckedUser = await isCheckUser(ctx.req.headers.authorization, idUser)

        if (!isCheckedUser) {
          return new Error("Not authenticated")
        } else {
          const games = await db.Game.findAll({
            attributes: [
              "snake_id",
              [Sequelize.fn("SUM", Sequelize.col("change_tvl")), "lost_tvl"],
              [Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "sum_change_gb"],
              [Sequelize.fn("SUM", Sequelize.col("bonus_amount")), "bonus_amount"],
              "nonce",
            ],
            group: ["snake_id", "nonce"],
            raw: true,
            where: {
              address,
              chainId,
              confirmed: 0,
            },
          })

          const now = new Date().getTime()

          const newDay = new Date().setUTCHours(12, 0, 0, 0)

          const dif = newDay - now

          let today

          if (dif < 0) {
            today = newDay
          } else {
            today = newDay - 86400000
          }

          if (games.length > 0) {
            const dbNonce = games[0].nonce

            const snakeIds = games.map((el) => el.snake_id)

            let stakeAmounts = []

            let gameBalances = []

            let increase = []

            let toWallet = []

            for (let el of games) {
              const mana = await db.GameArtifact.findOne({
                attributes: ["name"],
                raw: true,
                where: {
                  chainId,
                  snake_id: el.snake_id,
                  artifact_id: 20,
                  applying_time: {
                    [Op.gte]: today,
                  },
                },
              })

              const joker = await db.GameArtifact.findOne({
                attributes: ["name"],
                raw: true,
                where: {
                  chainId,
                  snake_id: el.snake_id,
                  artifact_id: 22,
                  applying_time: {
                    [Op.gte]: today,
                  },
                },
              })

              if (joker !== null) {
                stakeAmounts.push("0x" + (el.lost_tvl * 10 ** 18).toString(16))
                gameBalances.push("0x" + (el.sum_change_gb * 10 ** 18).toString(16))
                increase.push(false)
                toWallet.push(true)
              } else if (mana !== null) {
                let tvl = el.sum_change_gb - el.bonus_amount - el.lost_tvl
                increase.push(tvl > 0)
                stakeAmounts.push("0x" + (Math.abs(tvl) * 10 ** 18).toString(16))
                gameBalances.push("0x" + (el.bonus_amount * 10 ** 18).toString(16))
                toWallet.push(false)
              } else {
                stakeAmounts.push("0x" + (el.lost_tvl * 10 ** 18).toString(16))
                gameBalances.push("0x" + (el.sum_change_gb * 10 ** 18).toString(16))
                increase.push(false)
                toWallet.push(false)
              }
            }

            const signData = await getSignDataMultipleGameResults(
              address,
              snakeIds,
              stakeAmounts,
              gameBalances,
              increase,
              toWallet,
              dbNonce
            )

            const r = signData.r
            const s = signData.s
            const v = signData.v

            return { snakeIds, stakeAmounts, gameBalances, increase, toWallet, r, s, v }
          }

          return new Error("There are no unsaved games")
        }
      }
    },
  },
}

export default resolvers
