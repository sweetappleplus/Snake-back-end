//@ts-nocheck
require("dotenv").config()
import TelegramApi from "node-telegram-bot-api"

const logToken = process.env.TG_LOG_TOKEN
const agregatedToken = process.env.TG_AGREGATED_TOKEN
const adminToken = process.env.TG_ADMIN_TOKEN
// console.log(logToken)

const logBot = new TelegramApi(logToken, { polling: true })
const statsBot = new TelegramApi(agregatedToken, { polling: true })
const adminBot = new TelegramApi(adminToken, { polling: true })

export const startLogBot = async () => {
  logBot.setMyCommands([{ command: "/start", description: "Начальное приветствие" }])

  logBot.on("message", async (msg) => {
    console.log(msg)

    const text = msg.text
    const chatId = msg.chat.id

    if (text === "/start") {
      await logBot.sendMessage(chatId, "Добро пожаловать в телеграм бот статистики игры Cryptosnake")
    }
  })
}

export const startStatsBot = async () => {
  statsBot.setMyCommands([{ command: "/start", description: "Начальное приветствие" }])

  statsBot.on("message", async (msg) => {
    console.log(msg)

    const text = msg.text
    const chatId = msg.chat.id

    if (text === "/start") {
      await statsBot.sendMessage(chatId, "Добро пожаловать в телеграм бот статистики игры Cryptosnake")
    }
  })
}

export const startAdminBot = async () => {
  adminBot.setMyCommands([{ command: "/start", description: "Начальное приветствие" }])

  adminBot.on("message", async (msg) => {
    console.log(msg)

    const text = msg.text
    const chatId = msg.chat.id

    if (text === "/start") {
      await statsBot.sendMessage(chatId, "Добро пожаловать в админ бот игры Cryptosnake")
    }
  })
}

startLogBot()
startStatsBot()
// startAdminBot()

// const chatIds = [-1001555334562, 650722335]
const statIds = [650722335] /* main bot */
const adminIds = [237755397] /* system monitoring bot */
// const statIds = [] /* main bot */
// const chatIds = [-1001639338185, /* chat */ -1001625695980 /* channel */]
const channelIds = [-1001625695980 /* channel */]

export const startGameMessage = (snake_id, start_time, tvl, game_balance) => {
  channelIds.forEach((id) => {
    logBot.sendMessage(
      id,
      `Змея #${snake_id} начала игру ${new Date(start_time).toLocaleString()} с TVL ${tvl.toFixed(
        2
      )} SNK и Game Balance ${game_balance.toFixed(2)} SNK`
    )
  })
}

export const endGameMessage = (snake_id, end_time, change_game_balance, change_tvl, deaths) => {
  channelIds.forEach((id) => {
    logBot.sendMessage(
      id,
      `Змея #${snake_id} закончила игру ${new Date(end_time).toLocaleString()}, заработав ${change_game_balance.toFixed(
        2
      )} SNK и потратив ${change_tvl.toFixed(2)} SNK после ${deaths} столкновений`
    )
  })
}

export const destroySnakeMessage = (snake_id, destroy_time) => {
  channelIds.forEach((id) => {
    logBot.sendMessage(id, `Змея #${snake_id} была разбита пользователем ${new Date(destroy_time).toLocaleString()}`)
  })
}

export const deadSnakeMessage = (snake_id, death_time) => {
  channelIds.forEach((id) => {
    logBot.sendMessage(id, `Змея #${snake_id} погибла на арене ${new Date(death_time).toLocaleString()}`)
  })
}

export const hatchSnakeMessage = (snake_id, hatch_time) => {
  channelIds.forEach((id) => {
    logBot.sendMessage(id, `Змея #${snake_id} была вылуплена ${new Date(hatch_time).toLocaleString()}`)
  })
}

export const buyEggMessage = (eggId, typeId, chainId, purchaseAmount, purchaseTime) => {
  let snakeType

  switch (typeId) {
    case "1":
      snakeType = "Dasypeltis"
      break
    case "2":
      snakeType = "Viper"
      break
    case "3":
      snakeType = "Python"
      break
    case "4":
      snakeType = "Anaconda"
      break
    case "5":
      snakeType = "Black Mamba"
      break
  }

  let net

  switch (chainId) {
    case 56:
      net = "Mainnet"
      break
    case 97:
      net = "Testnet"
      break

    default:
      net = "Mainnet"
      break
  }

  channelIds.forEach((id) => {
    logBot.sendMessage(
      id,
      `Яйцо ${snakeType} #${eggId} было куплено ${new Date(purchaseTime).toLocaleString()} за ${purchaseAmount.toFixed(
        2
      )} SNK в сети ${net}`
    )
  })
}

export const bonusBoxWinMessage = (snake_id, end_time, change_game_balance, change_tvl, deaths) => {
  channelIds.forEach((id) => {
    logBot.sendMessage(
      id,
      `Змея #${snake_id} вскрыла Bonus Box ${new Date(
        end_time
      ).toLocaleString()}, выиграв ${change_game_balance.toFixed(2)} SNK и потратив ${change_tvl.toFixed(
        2
      )} SNK после ${deaths} столкновений`
    )
  })
}

export const bonusBoxLooseMessage = (snake_id, end_time, change_tvl, deaths) => {
  channelIds.forEach((id) => {
    logBot.sendMessage(
      id,
      `Змея #${snake_id} вскрыла Bonus Box ${new Date(
        end_time
      ).toLocaleString()} и проиграла, потратив ${change_tvl.toFixed(2)} SNK после ${deaths} столкновений`
    )
  })
}

export const agregatedStatsMessage = (
  time,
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
) => {
  statIds.forEach((id) => {
    statsBot.sendMessage(
      id,
      `По состоянию на ${new Date(
        time
      ).toLocaleString()} за прошедший час вылуплено змей ${hatch_qty}, куплено яиц ${eggs_qty} на сумму ${purchase_amount} SNK. 
      Змеями типа Dasypeltis сыграно игр ${dasypeltis_games}, выиграно ${dasypeltis_earn.toFixed(
        2
      )} SNK и потрачено ${dasypeltis_lost.toFixed(
        2
      )} SNK. Змеями типа Viper сыграно игр ${viper_games}, выиграно ${viper_earn.toFixed(
        2
      )} SNK и потрачено ${viper_lost.toFixed(
        2
      )} SNK. Змеями типа Python сыграно игр ${python_games}, выиграно ${python_earn.toFixed(
        2
      )} SNK и потрачено ${python_lost.toFixed(
        2
      )} SNK. Змеями типа Anaconda сыграно игр ${anaconda_games}, выиграно ${anaconda_earn.toFixed(
        2
      )} SNK и потрачено ${anaconda_lost.toFixed(
        2
      )} SNK. Змеями типа Black Mamba сыграно игр ${mamba_games}, выиграно ${mamba_earn.toFixed(
        2
      )} SNK и потрачено ${mamba_lost.toFixed(2)} SNK.`
    )
  })
}

export const lowBalanceMessage = (wallet, balance) => {
  adminIds.forEach((id) => {
    adminBot.sendMessage(id, `На кошельке ${wallet} низкий баланс! Осталось ${balance.toFixed(3)} BNB на балансе!`)
  })
}

export const balanceMessage = (lowerAdminBalance, unvestingAdminBalance) => {
  adminIds.forEach((id) => {
    adminBot.sendMessage(
      id,
      `На кошельке Lower Admin осталось ${lowerAdminBalance.toFixed(
        3
      )} BNB, на кошельке Unvesting Admin осталось ${unvestingAdminBalance.toFixed(3)} BNB.`
    )
  })
}
