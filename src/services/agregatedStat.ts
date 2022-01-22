// @ts-nocheck
import { Sequelize, Op } from "sequelize"
import db from "../database/models"
import { agregatedStatsMessage } from "./telegramBot"

export const agregatedStatBot = async () => {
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

  const dasypeltisGames = await db.Game.findAll({
    include: [
      {
        model: db.SnakeShop,
        required: true,
        where: {
          chainId: chainId,
          typeId: 1,
        },
      },
    ],
    group: ["SnakeShop.id", "snake_id", "change_game_balance", "change_tvl"],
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
  })

  let dasypeltis_games = 0
  let dasypeltis_earn = 0
  let dasypeltis_lost = 0

  if (dasypeltisGames.length > 0) {
    dasypeltisGames.forEach((dasypeltis) => {
      dasypeltis_games += +dasypeltis.games
      dasypeltis_earn += dasypeltis.earned
      dasypeltis_lost += dasypeltis.lost
    })
  }

  const viperGames = await db.Game.findAll({
    include: [
      {
        model: db.SnakeShop,
        required: true,
        where: {
          chainId: chainId,
          typeId: 2,
        },
      },
    ],
    group: ["SnakeShop.id", "snake_id", "change_game_balance", "change_tvl"],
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
  })

  let viper_games = 0
  let viper_earn = 0
  let viper_lost = 0

  if (viperGames.length > 0) {
    viperGames.forEach((viper) => {
      viper_games += +viper.games
      viper_earn += viper.earned
      viper_lost += viper.lost
    })
  }

  const pythonGames = await db.Game.findAll({
    include: [
      {
        model: db.SnakeShop,
        required: true,
        where: {
          chainId: chainId,
          typeId: 3,
        },
      },
    ],
    group: ["SnakeShop.id", "snake_id", "change_game_balance", "change_tvl"],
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
  })

  let python_games = 0
  let python_earn = 0
  let python_lost = 0

  if (pythonGames.length > 0) {
    pythonGames.forEach((python) => {
      python_games += +python.games
      python_earn += python.earned
      python_lost += python.lost
    })
  }

  const anacondaGames = await db.Game.findAll({
    include: [
      {
        model: db.SnakeShop,
        required: true,
        where: {
          chainId: chainId,
          typeId: 4,
        },
      },
    ],
    group: ["SnakeShop.id", "snake_id", "change_game_balance", "change_tvl"],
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
  })

  let anaconda_games = 0
  let anaconda_earn = 0
  let anaconda_lost = 0

  if (anacondaGames.length > 0) {
    anacondaGames.forEach((anaconda) => {
      anaconda_games += +anaconda.games
      anaconda_earn += anaconda.earned
      anaconda_lost += anaconda.lost
    })
  }

  const mambaGames = await db.Game.findAll({
    include: [
      {
        model: db.SnakeShop,
        required: true,
        where: {
          chainId: chainId,
          typeId: 5,
        },
      },
    ],
    group: ["SnakeShop.id", "snake_id", "change_game_balance", "change_tvl"],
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
  })

  let mamba_games = 0
  let mamba_earn = 0
  let mamba_lost = 0

  if (mambaGames.length > 0) {
    mambaGames.forEach((mamba) => {
      mamba_games += +mamba.games
      mamba_earn += mamba.earned
      mamba_lost += mamba.lost
    })
  }

  agregatedStatsMessage(
    now,
    hatch_qty,
    eggs_qty,
    purchase_amount,
    dasypeltis_games,
    dasypeltis_earn,
    dasypeltis_lost,
    viper_games,
    viper_earn,
    viper_lost,
    python_games,
    python_earn,
    python_lost,
    anaconda_games,
    anaconda_earn,
    anaconda_lost,
    mamba_games,
    mamba_earn,
    mamba_lost
  )
}

// agregatedStatBot()
