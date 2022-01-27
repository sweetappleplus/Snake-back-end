//@ts-nocheck
import cron from "node-cron"
import db from "../database/models"
import { activationCodesGeneration } from "./activationCodesGeneration"
import { writeSnakeShopContracts } from "./saveData"
import { writeFoodToAgregated } from "./writeFoodToAgregated"
import { writeRewardToAgregated } from "./AgregatedDB"
import { writeSnakeStatDB } from "./SnakeStatDB"
import { writeNftManagerEvents } from "./saveData"
import { agregatedStatBot } from "./agregatedStat"
import { getWalletBalance, getLowWalletBalance } from "./walletBalance"
import {ListenForTrades} from "./listenTrades";
import {ListenForTradesStatus} from "./listenForTradeStatus";

export const runCodesGeneration = async (): Promise<void> => {
  let dataExist
  dataExist = await db.ActivationCodes.findAll()
  if (dataExist.length === 0) {
    //here you can specify the quantity of activation codes of type 1

    activationCodesGeneration(100, 1, 1)

    //here you can specify the quantity of bloggers with activation codes of type 2

    let bloggersQuantity = 10
    for (let i = 2; i <= bloggersQuantity + 1; i++) {
      activationCodesGeneration(40, 2, i)
    }
  }
}

export const run = () => {
  writeSnakeShopContracts()
  writeFoodToAgregated().then(() => writeRewardToAgregated())
  writeSnakeStatDB()
}

export const Cron = () => {
  run()
  cron.schedule("30 0 */1 * * *", () => {
    run()
  })
}

export const CronFoodShop = () => {
  // writeSnakeShopContracts()
  // writeFoodToAgregated()
  cron.schedule("1 0 */1 * * *", () => {
    writeSnakeShopContracts()
    writeFoodToAgregated()
  })
}

export const CronTrades = () => {
  cron.schedule("*/30 * * * * *", ()=> {
    ListenForTrades();
  })
}

export const CronStatusTrade = () => {
  cron.schedule("*/5 * * * * *", ()=> {
    ListenForTradesStatus();
  })
}

export const CronAgregatedStat = () => {
  // writeRewardToAgregated()
  // writeSnakeStatDB()
  cron.schedule("10 0 */1 * * *", () => {
    writeRewardToAgregated()
    writeSnakeStatDB()
  })
}

export const CronNftManagerEvents = () => {
  // writeNftManagerEvents()
  cron.schedule("30 */10 * * * *", () => {
    writeNftManagerEvents()
  })
}

export const CronStatBot = () => {
  // agregatedStatBot()
  cron.schedule("0 1 */1 * * *", () => {
    agregatedStatBot()
  })
}

export const CronWalletLowBalanceBot = () => {
  // getLowWalletBalance()
  cron.schedule("0 5 */1 * * *", () => {
    getLowWalletBalance()
  })
}

export const CronWalletBalanceBot = () => {
  getWalletBalance()
  cron.schedule("0 0 */12 * * *", () => {
    getWalletBalance()
  })
}
