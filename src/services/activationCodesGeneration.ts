import db from "../database/models"
import crypto from "crypto"
import fs from "fs"

export const activationCodesGeneration = async (
  usersQuantity: number,
  type: number,
  bloggerId: number
) => {
  let codesArr: string[] = []
  for (let i = 0; i < usersQuantity; i++) {
    let code: string = crypto.randomBytes(4).toString("hex")

    await db.ActivationCodes.create({ activation_code: code, type: type, blogger_id: bloggerId })

    codesArr.push(code)
  }

  const content = JSON.stringify(codesArr)
  fs.writeFileSync("./src/data/activationCodes.json", content)
}
