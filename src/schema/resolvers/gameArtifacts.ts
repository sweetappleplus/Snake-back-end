//@ts-nocheck
require("dotenv").config()
import { Sequelize, Op } from "sequelize"
import db from "../../database/models"
import { isCheckUser } from "../../utils/checkIsUser"

const resolvers = {
  Query: {
    getArtifacts: async (parent: any, args: any, ctx: any) => {
      // const { snake_id, chainId, idUser } = args
      const { snake_id, chainId } = args

      // if (idUser == null) {
      //   return new Error("Sign message in wallet")
      // } else {
      //   const isCheckedUser = await isCheckUser(ctx.req.headers.authorization, idUser)

      //   if (!isCheckedUser) {
      //     return new Error("Not authenticated")
      //   } else {
      const now = new Date().getTime()

      const newDay = new Date().setUTCHours(12, 0, 0, 0)

      const dif = newDay - now

      let today

      if (dif < 0) {
        today = newDay
      } else {
        today = newDay - 86400000
      }

      let pixelFreeze = false
      let bombardo = false
      let scaleArmor = false
      let speedBuffProf = false
      let speedNoober = false
      let burger = false
      let fiveGames = false
      let tenGames = false
      let spasm = false
      let mana = false
      let digger = false
      let joker = false
      let sniper = false

      let mysteryBox = false
      let bomb = false
      let mouse = false
      let trophy = false
      let rainbowUnicorn = false
      let shadowSnake = false

      const pixelFreezeArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 11,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (pixelFreezeArt !== null) pixelFreeze = true

      const bombardoArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 12,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (bombardoArt !== null) bombardo = true

      const scaleArmorArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 13,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (scaleArmorArt !== null) scaleArmor = true

      const speedBuffArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 14,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (speedBuffArt !== null) speedBuffProf = true

      const speedNooberArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 15,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (speedNooberArt !== null) speedNoober = true

      const burgerArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 16,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (burgerArt !== null) burger = true

      const fiveGamesArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 17,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (fiveGamesArt !== null) fiveGames = true

      const tenGamesArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 18,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (tenGamesArt !== null) tenGames = true

      const spasmArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 19,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (spasmArt !== null) spasm = true

      const manaArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 20,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (manaArt !== null) mana = true

      const diggerArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 21,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (diggerArt !== null) digger = true

      const jokerArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 22,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (jokerArt !== null) joker = true

      const sniperArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 23,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (sniperArt !== null) sniper = true

      const oldArtifacts = await db.ArtifactEvent.findAll({
        attributes: ["event"],
        raw: true,
        where: {
          chainId,
          snakeId: snake_id,
        },
      })

      if (oldArtifacts.length > 0) {
        oldArtifacts.map((el) => {
          switch (el.event) {
            case "ApplyMysteryBoxArtifact":
              mysteryBox = true
              break
            case "ApplyBombArtifact":
              bomb = true
              break
            case "ApplyMouseArtifact":
              mouse = true
              break
            case "ApplyTrophyArtifact":
              trophy = true
              break
            case "ApplyRainbowUnicornArtifact":
              rainbowUnicorn = true
              break
            case "ApplyShadowSnakeArtifact":
              shadowSnake = true
              break
          }
        })
      }

      return {
        pixelFreeze,
        bombardo,
        scaleArmor,
        speedBuffProf,
        speedNoober,
        burger,
        fiveGames,
        tenGames,
        spasm,
        mana,
        digger,
        joker,
        sniper,
        mysteryBox,
        bomb,
        mouse,
        trophy,
        rainbowUnicorn,
        shadowSnake,
      }
      //   }
      // }
    },

    getAppliedArtifacts: async (parent: any, args: any, ctx: any) => {
      // const { snake_id, chainId, idUser } = args
      const { snake_id, chainId } = args

      // if (idUser == null) {
      //   return new Error("Sign message in wallet")
      // } else {
      //   const isCheckedUser = await isCheckUser(ctx.req.headers.authorization, idUser)

      //   if (!isCheckedUser) {
      //     return new Error("Not authenticated")
      //   } else {
      const now = new Date().getTime()

      const newDay = new Date().setUTCHours(12, 0, 0, 0)

      const dif = newDay - now

      let today

      if (dif < 0) {
        today = newDay
      } else {
        today = newDay - 86400000
      }

      let appliedArtifacts = []

      const pixelFreezeArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 11,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (pixelFreezeArt !== null) appliedArtifacts.push(11)

      const bombardoArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 12,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (bombardoArt !== null) appliedArtifacts.push(12)

      const scaleArmorArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 13,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (scaleArmorArt !== null) appliedArtifacts.push(13)

      const speedBuffArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 14,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (speedBuffArt !== null) appliedArtifacts.push(14)

      const speedNooberArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 15,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (speedNooberArt !== null) appliedArtifacts.push(15)

      const burgerArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 16,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (burgerArt !== null) appliedArtifacts.push(16)

      const fiveGamesArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 17,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (fiveGamesArt !== null) appliedArtifacts.push(17)

      const tenGamesArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 18,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (tenGamesArt !== null) appliedArtifacts.push(18)

      const spasmArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 19,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (spasmArt !== null) appliedArtifacts.push(19)

      const manaArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 20,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (manaArt !== null) appliedArtifacts.push(20)

      const diggerArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 21,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (diggerArt !== null) appliedArtifacts.push(21)

      const jokerArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 22,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (jokerArt !== null) appliedArtifacts.push(22)

      const sniperArt = await db.GameArtifact.findOne({
        attributes: ["name"],
        raw: true,
        where: {
          chainId,
          snake_id,
          artifact_id: 23,
          applying_time: {
            [Op.gte]: today,
          },
        },
      })

      if (sniperArt !== null) appliedArtifacts.push(23)

      return { appliedArtifacts }
      //   }
      // }
    },
  },
}

export default resolvers
