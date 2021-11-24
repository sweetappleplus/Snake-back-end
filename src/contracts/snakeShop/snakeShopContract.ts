//@ts-nocheck
import Web3 from "web3"
import { networks } from "../../const/CONST"
import snakeShopABI from "./snakeEggsShopABI.json"

const BSC_MAIN = new Web3(networks.bsc_main)
const BSC_TEST = new Web3(networks.bsc_test)

export const snakeShopContractTest = new BSC_TEST.eth.Contract(
  snakeShopABI,
  "0xf5f15185da30607ccc680A6743a1A4B636f357D4"
)

export const snakeShopContractMain = new BSC_MAIN.eth.Contract(
  snakeShopABI,
  "0xf5f15185da30607ccc680A6743a1A4B636f357D4"
)

export const snakeShopContracts = [
  {
    BSC_TEST,
    chainId: 97,
    snakeShopContractTest,
    contractTitle: "snakeShopContractTest",
    event: "BuySnake",
    startBlock: 14225233,
  },
  {
    BSC_MAIN,
    chainId: 56,
    snakeShopContractMain,
    contractTitle: "snakeShopContractMain",
    event: "BuySnake",
    startBlock: 12350000,
  },
]
