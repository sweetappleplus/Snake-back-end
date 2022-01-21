// @ts-nocheck
import { Sequelize, Op, QueryTypes } from "sequelize"
import db from "../database/models"
import SnakeStat from "../database/models/SnakeStat"
import { agregatedStatsMessage } from "./telegramBot"

export const agregatedStat = async () => {
  const chainId = 56
  const now = new Date().getTime()
  const hourAgo = now - 3600000

  const hatchedSnakes = await db.SnakeStat.findAll({
    attributes: [[Sequelize.fn("COUNT", Sequelize.col("hatched")), "quantity"]],
    raw: true,
    where: {
      hatched: true,
      chainId: chainId,
      hatching_time: { [Op.between]: [hourAgo, now] },
    },
  })

  const hatch_qty = +hatchedSnakes[0].quantity

  const eggs = await db.SnakeShop.findAll({
    attributes: [
      [Sequelize.fn("COUNT", Sequelize.col("eggId")), "quantity"],
      [Sequelize.fn("SUM", Sequelize.col("purchaseAmount")), "amount"],
    ],
    raw: true,
    where: {
      chainId: chainId,
      purchaseTime: { [Op.between]: [hourAgo, now] },
    },
  })

  const eggs_qty = +eggs[0].quantity
  const purchase_amount = +eggs[0].amount

  const dasypeltis = await db.Game.findAll({
    include: [
      {
        model: db.SnakeShop,
        required: true,
        where: {
          chainId: chainId,
          typeId: 1,
        },
        group: ["SnakeShop.id"],
      },
    ],
    attributes: [
      [Sequelize.fn("COUNT", Sequelize.col("snake_id")), "games"],
      [Sequelize.fn("SUM", Sequelize.col("change_game_balance")), "earned"],
      [Sequelize.fn("SUM", Sequelize.col("change_tvl")), "lost"],
    ],
    raw: true,
    where: {
      chainId: chainId,
      start_time: { [Op.between]: [hourAgo, now] },
    },
    group: ["snake_id", "change_game_balance", "change_tvl"],
  })

  // const dasypeltis = Sequelize.query(
  //   "SELECT COUNT(a.snake_id), SUM(a.change_game_balance), SUM(a.change_tvl) FROM (SELECT snake_id, change_game_balance, change_tvl FROM public.game WHERE start_time BETWEEN '2022-01-19 12:00:00.000+00' AND '2022-01-21 12:00:00.000+00' AND chainId = 56 GROUP BY snake_id, change_game_balance, change_tvl) a INNER JOIN public.snake_stat b ON b.snake_id = CAST (a.snake_id as integer) WHERE b.type = 5 AND b.chainId = 56",
  //   { type: QueryTypes.SELECT }
  // )

  // Sequelize.query("SELECT * FROM public.game WHERE snake_id = '1766'").then(console.log)

  // console.log("=========+++++++++++++++++================+++++++++++++++=", dasypeltis)
  // console.log("=========+++++++++++++++++================+++++++++++++++=", purchase_amount)

  // agregatedStatsMessage(
  //   now,
  //   hatch_qty,
  //   eggs_qty,
  //   purchase_amount,
  //   dasypeltis_games,
  //   dasypeltis_earn,
  //   dasypeltis_lost,
  //   viper_games,
  //   viper_earn,
  //   viper_lost,
  //   python_games,
  //   python_earn,
  //   python_lost,
  //   anaconda_games,
  //   anaconda_earn,
  //   anaconda_lost,
  //   mamba_games,
  //   mamba_earn,
  //   mamba_lost
  // )
}

// agregatedStat()
