//@ts-nocheck
require("dotenv").config()
import TelegramApi from "node-telegram-bot-api"

const token = "5088737090:AAH2oHh9vjsm2EahCCLF4WHGYbhAXRzx7X0"

const bot = new TelegramApi(token, { polling: true })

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

export const startGameMessage = async (snake_id, start_time, tvl, game_balance) => {
  bot.on("message", async (msg) => {
    const text = msg.text
    const chatId = msg.chat.id
    await bot.sendMessage(
      chatId,
      `Змея #${snake_id} начала игру в ${start_time} с TVL ${tvl} SNK и Game Balance ${game_balance} SNK`
    )
  })
}

export const endGameMessage = async (snake_id, end_time, change_game_balance, change_tvl, deaths) => {
  bot.on("message", async (msg) => {
    const text = msg.text
    const chatId = msg.chat.id
    await bot.sendMessage(
      chatId,
      `Змея #${snake_id} закончила игру в ${end_time}, заработав ${change_game_balance} SNK и потратив ${change_tvl} SNK после ${deaths} столкновений`
    )
  })
}
