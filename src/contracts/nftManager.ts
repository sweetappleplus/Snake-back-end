//@ts-nocheck
import Web3 from "web3"
import { networks } from "../const/CONST"
import NFTManagerABI from "../const/abi/nftManagerABI.json"

const BSC_MAIN = new Web3(networks.bsc_main_reserve)
const BSC_TEST = new Web3(networks.bsc_test)

const NFTManagerAddress = "0xb57f85cab3942b673c1aca56733bd2b311bdb994"

const NFTManagerMainnet = new BSC_MAIN.eth.Contract(NFTManagerABI, NFTManagerAddress)

const NFTManagerTestnet = new BSC_TEST.eth.Contract(NFTManagerABI, NFTManagerAddress)

export async function getSnakeStatistic(snakeId, chainId) {
  let stats
  try {
    if (chainId == 56) {
      stats = await NFTManagerMainnet.methods.getSnakeStats(snakeId).call()
    } else {
      stats = await NFTManagerTestnet.methods.getSnakeStats(snakeId).call()
    }
  } catch (e) {
    return "snake isn`t hatched"
  }
  return stats
}

// getSnakeStatistic(1682, 56).then(console.log)

export const nftManagerEvents = [
  {
    BSC_TEST,
    chainId: 97,
    NFTManagerTestnet,
    contractTitle: "NFTManagerTestDestroy",
    event: "DestroySnake",
    startBlock: 14574706,
  },
  {
    BSC_MAIN,
    chainId: 56,
    NFTManagerMainnet,
    contractTitle: "NFTManagerMainDestroy",
    event: "DestroySnake",
    startBlock: 13081958,
  },
  {
    BSC_TEST,
    chainId: 97,
    NFTManagerTestnet,
    contractTitle: "NFTManagerTestDead",
    event: "UpdateStakeIsDead",
    startBlock: 14574706,
  },
  {
    BSC_MAIN,
    chainId: 56,
    NFTManagerMainnet,
    contractTitle: "NFTManagerMainDead",
    event: "UpdateStakeIsDead",
    startBlock: 13081958,
  },
  {
    BSC_TEST,
    chainId: 97,
    NFTManagerTestnet,
    contractTitle: "NFTManagerTestHatch",
    event: "HatchEgg",
    startBlock: 14574706,
  },
  {
    BSC_MAIN,
    chainId: 56,
    NFTManagerMainnet,
    contractTitle: "NFTManagerMainHatch",
    event: "HatchEgg",
    startBlock: 13081958,
  },
]
