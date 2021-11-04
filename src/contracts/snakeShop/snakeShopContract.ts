//@ts-nocheck
import Web3 from "web3"
import { networks } from "../../const/CONST"
import snakeShopABI from "./snakeShopABI.json"

const BSC_MAIN = new Web3(networks.bsc_main)
const BSC_TEST = new Web3(networks.bsc_test)

export const snakeShopContractTest = new BSC_TEST.eth.Contract(
  snakeShopABI,
  "0x807863BFBb44fCbF74a4d5866dE2D1074a2f53E7"
)

export const snakeShopContractMain = new BSC_MAIN.eth.Contract(
  snakeShopABI,
  "0x807863BFBb44fCbF74a4d5866dE2D1074a2f53E7"
)

export const snakeShopContracts = [
  {
    BSC_TEST,
    chainId: 97,
    snakeShopContractTest,
    contractTitle: "snakeShopContractTest",
    event: "BuySnake",
    startBlock: 13740000,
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
