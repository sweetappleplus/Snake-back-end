// @ts-nocheck
import db from "../database/models"
import codes from "../data/newActivationCodes.json"

export const activationNewCodesGeneration = async () => {
  // console.log(codes)
  let arr: [] = []
  const parseData = codes
  // console.log(parseData)
  for (let i = 0; i < parseData.length; i++) {
    await db.NewActivationCodes.create({
      coupon: parseData[i].coupon,
      balance: parseData[i].balance,
    })
  }
}
