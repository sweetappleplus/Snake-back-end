//@ts-nocheck
import cron from "node-cron"
import db from "../database/models"
import { activationCodesGeneration } from "./activationCodesGeneration"
import { writeSnakeShopContracts } from "./saveData"
import { writeFoodToAgregated } from "./writeFoodToAgregated"
import { writeRewardToAgregated } from "./AgregatedDB"
import { writeNftManagerEvents } from "./saveData"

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

export const CronAgregated = () => {
  // writeRewardToAgregated()
  cron.schedule("5 0 */1 * * *", () => {
    writeRewardToAgregated()
  })
}

export const CronNftManagerEvents = () => {
  // writeNftManagerEvents()
  cron.schedule("30 */10 * * * *", () => {
    writeNftManagerEvents()
  })
}
