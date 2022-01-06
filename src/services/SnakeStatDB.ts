// @ts-nocheck
import { Sequelize, Op } from "sequelize"
import db from "../database/models"
import { getSnakeStatistic } from "../contracts/nftManager"
import { earned } from "../contracts/stakingPool"
import axios from "axios"

const getSNKRate = async () => {
  try {
    let result = await axios.get("https://pro-api.coinmarketcap.com/v1/tools/price-conversion", {
      // let result = await axios.get("https://pro-api.coinmarketcap.com/v1/cryptocurrency/map", {
      params: {
        id: 14239,
        amount: 1,
      },
      headers: {
        // 'X-CMC_PRO_API_KEY': process.env.COINMARKETCAP_API_KEY
        "X-CMC_PRO_API_KEY": "13c022f3-9f49-4d85-880b-438dff32dfc0",
      },
    })

    return result.data.data.quote.USD.price
    // return result.data.data
  } catch (e) {
    console.log(e.response.data.error_message)
    return 0
  }
}

export const writeSnakeStatDB = async () => {
  const chains = await db.SnakeShop.findAll({
    attributes: [[Sequelize.fn("DISTINCT", Sequelize.col("chainId")), "chainId"]],
  })

  const rate = await getSNKRate()

  for (const chain of chains) {
    const lastSnake = await db.SnakeShop.findAll({
      order: [["eggId", "DESC"]],
      raw: true,
      nest: true,
      limit: 1,
      where: {
        chainId: chain.chainId,
      },
    })

    for (let i = 1; i <= lastSnake[0].eggId; i++) {
      try {
        const stat = await getSnakeStatistic(i, chain.chainId)

        if (stat == "snake isn`t hatched") {
          const foundItem = await db.SnakeStat.findOne({
            where: { chainId: chain.chainId, snake_id: i },
          })
          if (!foundItem) {
            await db.SnakeStat.create({
              snake_id: i,
              chainId: chain.chainId,
              hatched: false,
            })
          }
          // else {
          //   await db.SnakeStat.update(
          //     {
          //       hatched: false,
          //     },
          //     {
          //       where: {
          //         snake_id: i,
          //         chainId: chain.chainId,
          //       },
          //     }
          //   )
          // }
        } else {
          const snakeEarned = await earned(i, chain.chainId)

          const earn = snakeEarned / 10 ** 18

          const APR = stat.APR / 10 ** 18

          const BonusAPR = stat.BonusAPR / 10 ** 18

          const TVL = stat.StakeAmount / 10 ** 18

          const GameBalance = stat.GameBalance / 10 ** 18

          const MarketPrice = (TVL + GameBalance + earn) * rate

          const foundItem = await db.SnakeStat.findOne({
            where: { chainId: chain.chainId, snake_id: i },
          })
          if (!foundItem) {
            await db.SnakeStat.create({
              snake_id: i,
              chainId: chain.chainId,
              type: stat.Type,
              hatching_time: stat.HatchingTime * 1000,
              apr: APR,
              bonus_apr: BonusAPR,
              tvl: TVL,
              game_balance: GameBalance,
              rate: rate,
              market_price: MarketPrice,
              times_feeded: stat.TimesFeeded,
              times_feeded_mt_treshold: stat.TimesFeededMoreThanTreshold,
              previous_feeded_time: stat.PreviousFeededTime * 1000,
              last_feeded_time: stat.LastFeededTime * 1000,
              times_rate_updated: stat.TimesRateUpdated,
              dead: stat.IsDead,
              destroy_lock: stat.DestroyLock * 1000,
              hatched: true,
            })
          } else {
            await db.SnakeStat.update(
              {
                type: stat.Type,
                hatching_time: stat.HatchingTime * 1000,
                apr: APR,
                bonus_apr: BonusAPR,
                tvl: TVL,
                game_balance: GameBalance,
                rate: rate,
                market_price: MarketPrice,
                times_feeded: stat.TimesFeeded,
                times_feeded_mt_treshold: stat.TimesFeededMoreThanTreshold,
                previous_feeded_time: stat.PreviousFeededTime * 1000,
                last_feeded_time: stat.LastFeededTime * 1000,
                times_rate_updated: stat.TimesRateUpdated,
                dead: stat.IsDead,
                destroy_lock: stat.DestroyLock * 1000,
                hatched: true,
              },
              {
                where: {
                  snake_id: i,
                  chainId: chain.chainId,
                },
              }
            )
          }
        }
      } catch (e) {
        console.error(e.message)
      }
    }
  }
}
