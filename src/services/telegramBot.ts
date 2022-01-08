//@ts-nocheck
require("dotenv").config()
import TelegramApi from "node-telegram-bot-api"

const logToken = process.env.TG_LOG_TOKEN
const agregatedToken = process.env.TG_AGREGATED_TOKEN

const bot = new TelegramApi(logToken, { polling: true })

export const startBot = async () => {
  bot.setMyCommands([{ command: "/start", description: "Начальное приветствие" }])

  bot.on("message", async (msg) => {
    console.log(msg)

    const text = msg.text
    const chatId = msg.chat.id

    if (text === "/start") {
      await bot.sendMessage(chatId, "Добро пожаловать в телеграм бот статистики игры Cryptosnake")
    }
  })
}

startBot()

// const chatIds = [-1001555334562, 650722335]
// const chatIds = [650722335]
// const chatIds = [-1001639338185, /* chat */ -1001625695980 /* channel */]
const chatIds = [-1001625695980 /* channel */]

export const startGameMessage = (snake_id, start_time, tvl, game_balance) => {
  chatIds.forEach((id) => {
    bot.sendMessage(
      id,
      `Змея #${snake_id} начала игру ${new Date(start_time).toLocaleString()} с TVL ${tvl.toFixed(
        2
      )} SNK и Game Balance ${game_balance.toFixed(2)} SNK`
    )
  })
}

export const endGameMessage = (snake_id, end_time, change_game_balance, change_tvl, deaths) => {
  chatIds.forEach((id) => {
    bot.sendMessage(
      id,
      `Змея #${snake_id} закончила игру ${new Date(end_time).toLocaleString()}, заработав ${change_game_balance.toFixed(
        2
      )} SNK и потратив ${change_tvl.toFixed(2)} SNK после ${deaths} столкновений`
    )
  })
}

export const destroySnakeMessage = (snake_id, destroy_time) => {
  chatIds.forEach((id) => {
    bot.sendMessage(id, `Змея #${snake_id} была разбита пользователем ${new Date(destroy_time).toLocaleString()}`)
  })
}

export const deadSnakeMessage = (snake_id, death_time) => {
  chatIds.forEach((id) => {
    bot.sendMessage(id, `Змея #${snake_id} погибла на арене ${new Date(death_time).toLocaleString()}`)
  })
}
