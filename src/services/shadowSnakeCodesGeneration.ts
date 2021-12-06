// @ts-nocheck
import db from "../database/models"
import codes from "../data/shadowSnakeCodes.json"

export const shadowSnakeCodesGeneration = async () => {
  // console.log(codes)
  let arr: [] = []
  const parseData = codes
  // console.log(parseData)
  for (let i = 0; i < parseData.length; i++) {
    await db.ShadowSnakeCodes.create({
      coupon: parseData[i].coupon,
    })
  }
}
