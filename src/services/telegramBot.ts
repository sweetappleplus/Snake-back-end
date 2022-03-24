//@ts-nocheck
require("dotenv").config()
import TelegramApi from "node-telegram-bot-api"

const logToken = process.env.TG_LOG_TOKEN
// const agregatedToken = process.env.TG_AGREGATED_TOKEN
// const adminToken = process.env.TG_ADMIN_TOKEN
// console.log(logToken)

// const logBot = new TelegramApi(logToken, { polling: true })
// const statsBot = new TelegramApi(agregatedToken, { polling: true })
// const adminBot = new TelegramApi(adminToken, { polling: true })

// export const startLogBot = async () => {
//   logBot.setMyCommands([{ command: "/start", description: "Начальное приветствие" }])

//   logBot.on("message", async (msg) => {
//     console.log(msg)

//     const text = msg.text
//     const chatId = msg.chat.id

//     if (text === "/start") {
//       await logBot.sendMessage(chatId, "Добро пожаловать в телеграм бот статистики игры Cryptosnake")
//     }
//   })
// }

// startLogBot()

// const statIds = [+process.env.MY_TG_ID]
// const adminIds = [+process.env.SYSTEM_MONITORING_ID]
// const chatIds = [-1001639338185, /* chat */ -1001625695980 /* channel */]
const channelIds = [+process.env.CHANNEL_ID]

export const startGameMessage = (snake_id, start_time, tvl, game_balance) => {
  // channelIds.forEach((id) => {
  //   logBot.sendMessage(
  //     id,
  //     `Змея #${snake_id} начала игру ${new Date(start_time).toLocaleString()} с TVL ${tvl.toFixed(
  //       2
  //     )} SNK и Game Balance ${game_balance.toFixed(2)} SNK`
  //   )
  // })
}

export const endGameMessage = (snake_id, end_time, change_game_balance, change_tvl, deaths) => {
  // channelIds.forEach((id) => {
  //   logBot.sendMessage(
  //     id,
  //     `Змея #${snake_id} закончила игру ${new Date(end_time).toLocaleString()}, заработав ${change_game_balance.toFixed(
  //       2
  //     )} SNK и потратив ${change_tvl.toFixed(2)} SNK после ${deaths} столкновений`
  //   )
  // })
}

export const destroySnakeMessage = (snake_id, destroy_time) => {
  // channelIds.forEach((id) => {
  //   logBot.sendMessage(id, `Змея #${snake_id} была разбита пользователем ${new Date(destroy_time).toLocaleString()}`)
  // })
}

export const deadSnakeMessage = (snake_id, death_time) => {
  // channelIds.forEach((id) => {
  //   logBot.sendMessage(id, `Змея #${snake_id} погибла на арене ${new Date(death_time).toLocaleString()}`)
  // })
}

export const hatchSnakeMessage = (snake_id, hatch_time) => {
  // channelIds.forEach((id) => {
  //   logBot.sendMessage(id, `Змея #${snake_id} была вылуплена ${new Date(hatch_time).toLocaleString()}`)
  // })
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

  // channelIds.forEach((id) => {
  //   logBot.sendMessage(
  //     id,
  //     `Яйцо ${snakeType} #${eggId} было куплено ${new Date(purchaseTime).toLocaleString()} за ${purchaseAmount.toFixed(
  //       2
  //     )} SNK в сети ${net}`
  //   )
  // })
}

export const bonusBoxWinMessage = (snake_id, end_time, change_game_balance, change_tvl, deaths) => {
  // channelIds.forEach((id) => {
  //   logBot.sendMessage(
  //     id,
  //     `Змея #${snake_id} вскрыла Bonus Box ${new Date(
  //       end_time
  //     ).toLocaleString()}, выиграв ${change_game_balance.toFixed(2)} SNK и потратив ${change_tvl.toFixed(
  //       2
  //     )} SNK после ${deaths} столкновений`
  //   )
  // })
}

export const bonusBoxLooseMessage = (snake_id, end_time, change_tvl, deaths) => {
  // channelIds.forEach((id) => {
  //   logBot.sendMessage(
  //     id,
  //     `Змея #${snake_id} вскрыла Bonus Box ${new Date(
  //       end_time
  //     ).toLocaleString()} и проиграла, потратив ${change_tvl.toFixed(2)} SNK после ${deaths} столкновений`
  //   )
  // })
}
