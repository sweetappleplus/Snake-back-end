//@ts-nocheck
import db from "../database/models"
import { formatedSnakeShopData } from "../utils/FormatedData"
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
        if (temp.length !== 0) {
          let arr = formatedSnakeShopData(temp)
          db.SnakeShop.bulkCreate(arr, { ignoreDuplicates: true })
        } else {
          console.log("Object is empty")
        }
        break
      case "snakeShopContractTest":
        if (temp.length !== 0) {
          let arr = formatedSnakeShopData(temp)
          db.SnakeShop.bulkCreate(arr, { ignoreDuplicates: true })
        } else {
          console.log("Object is empty")
        }
        break
      case "NFTManagerTestDestroy":
        if (temp.length !== 0) {
          temp.forEach((element) => {
            //bot
            const snake_id = +element.returnValues.tokenId
            db.SnakeStat.update(
              {
                destroyed: true,
                destroy_time: element.timestamp,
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
      case "NFTManagerMainDestroy":
        if (temp.length !== 0) {
          temp.forEach((element) => {
            //bot
            const snake_id = +element.returnValues.tokenId
            db.SnakeStat.update(
              {
                destroyed: true,
                destroy_time: element.timestamp,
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
        if (temp.length !== 0) {
          temp.forEach((element) => {
            console.log("elemenet", element)

            //bot
            const snake_id = +element.returnValues.snakeId
            console.log("snake_id", snake_id)

            db.SnakeStat.update(
              {
                dead: true,
                death_time: element.timestamp,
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
      case "NFTManagerMainDead":
        if (temp.length !== 0) {
          temp.forEach((element) => {
            //bot
            const snake_id = +element.returnValues.snakeId
            db.SnakeStat.update(
              {
                dead: true,
                death_time: element.timestamp,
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
        if (temp.length !== 0) {
          // temp.forEach((element) => {
          //   const snake_id = element.returnValues.tokenId
          //   //bot
          // })
          console.log("Eggs hatched")
        } else {
          console.log("Object is empty")
        }
        break
      case "NFTManagerMainHatch":
        if (temp.length !== 0) {
          // temp.forEach((element) => {
          //   const snake_id = element.returnValues.tokenId
          //   //bot
          // })
          console.log("Eggs hatched")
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
