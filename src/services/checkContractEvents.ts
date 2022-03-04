//@ts-nocheck
import db from "../database/models"
import { formatedSnakeShopData, formatedSnakeShopAirdrop } from "../utils/FormatedData"
import { destroySnakeMessage, deadSnakeMessage, hatchSnakeMessage, buyEggMessage } from "./telegramBot"
let startFromBlock
let count = 0

const getStartBlock = async (startContract: string, contractTitle: string) => {
  let startBlock = await db.StartBlock.findOne({
    where: { contract: contractTitle },
  })

  if (startBlock === null) {
    startBlock = await db.StartBlock.create({
      contract: contractTitle,
      blockNumber: startContract,
    })
  }

  return startBlock.blockNumber
}

const checkEvents = async (network, chainId, contract, event, fromBlock, toBlock) => {
  try {
    const tmp = await contract.getPastEvents(event, { fromBlock, toBlock }, (err, events) => events)
    count = 0

    let tmpWithData = await Promise.all(
      tmp.map(async (e) => {
        let data = await network.eth.getBlock(e.blockNumber).then((block) => {
          // let data = {
          //   chainId: chainId,
          // }
          return {
            chainId: chainId,
            timestamp: block.timestamp * 1000,
          }
        })

        let objWithChain = Object.assign(e, data)
        return objWithChain
      })
    )
    return tmpWithData
  } catch (err) {
    console.error(`Error in getEvents`)
    // console.error(err)
    count++
    console.log(count)
    if (count > 15) {
      count = 0
      throw new Error("Too many failed getEvents")
    } else {
      return await checkEvents(network, chainId, contract, event, fromBlock, toBlock)
    }
  }
}

export const checkContractEvents = async (network, chainId, contract, contractTitle, event, startContract) => {
  const latestBlock = await network.eth.getBlockNumber()
  console.log("latestBlock", latestBlock, "for contract", contractTitle)
  let result = []
  startFromBlock = await getStartBlock(startContract, contractTitle)
  console.log(startFromBlock, "-------- startBlock for contract", contractTitle)

  for (let idx = startFromBlock; idx < latestBlock; idx += 4000) {
    const temp = await checkEvents(network, chainId, contract, event, idx, idx + 4000)

    // console.log(temp)

    switch (contractTitle) {
      case "snakeShopContractMain":
      case "snakeShopContractTest":
        if (temp.length !== 0) {
          let arr = formatedSnakeShopData(temp)
          arr.forEach((element) => {
            const eggId = element.eggId
            const typeId = element.typeId
            const chainId = element.chainId
            const purchaseAmount = element.purchaseAmount
            const purchaseTime = element.purchaseTime

            if (chainId === 56) buyEggMessage(eggId, typeId, chainId, purchaseAmount, purchaseTime)
          })
          db.SnakeShop.bulkCreate(arr, { ignoreDuplicates: true })
        } else {
          console.log("Object is empty")
        }
        break

      case "snakeShopAirdropTest":
      case "snakeShopAirdropMain":
        if (temp.length !== 0) {
          let arr = formatedSnakeShopAirdrop(temp)
          for (let i = 0; i <= arr.length; i += 999) {
            let array = arr.slice(i, i + 999)
            db.SnakeShop.bulkCreate(array, { ignoreDuplicates: true })
          }

        } else {
          console.log("Object is empty")
        }
        break

      case "NFTManagerTestDestroy":
      case "NFTManagerMainDestroy":
        if (temp.length !== 0) {
          temp.forEach((element) => {
            const snake_id = +element.returnValues.tokenId
            const destroy_time = element.timestamp

            if (chainId === 56) destroySnakeMessage(snake_id, destroy_time)

            db.SnakeStat.update(
              {
                destroyed: true,
                destroy_time,
              },
              {
                where: {
                  snake_id,
                  chainId: element.chainId,
                },
              }
            )
          })
        } else {
          console.log("Object is empty")
        }
        break

      case "NFTManagerTestDead":
      case "NFTManagerMainDead":
        if (temp.length !== 0) {
          temp.forEach((element) => {
            const snake_id = +element.returnValues.snakeId
            const death_time = element.timestamp

            if (chainId === 56) deadSnakeMessage(snake_id, death_time)

            db.SnakeStat.update(
              {
                dead: true,
                death_time,
              },
              {
                where: {
                  snake_id,
                  chainId: element.chainId,
                },
              }
            )
          })
        } else {
          console.log("Object is empty")
        }
        break

      case "NFTManagerTestHatch":
      case "NFTManagerMainHatch":
        if (temp.length !== 0) {
          temp.forEach((element) => {
            const snake_id = +element.returnValues.tokenId
            const hatching_time = element.timestamp

            if (chainId === 56) hatchSnakeMessage(snake_id, hatching_time)

            db.SnakeStat.update(
              {
                hatch: true,
                hatching_time,
              },
              {
                where: {
                  snake_id,
                  chainId: element.chainId,
                },
              }
            )
          })
        } else {
          console.log("Object is empty")
        }
        break
    }

    db.StartBlock.update({ blockNumber: idx + 1 }, { where: { contract: contractTitle } })
    console.log(idx, contractTitle)
  }

  db.StartBlock.update({ blockNumber: latestBlock + 1 }, { where: { contract: contractTitle } })
  return result
}
