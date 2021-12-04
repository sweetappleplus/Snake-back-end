//@ts-nocheck
import Web3 from "web3"
import { networks } from "../../const/CONST"
import snakeShopABI from "../../const/abi/snakeEggsShopABI.json"

const BSC_MAIN = new Web3(networks.bsc_main)
const BSC_TEST = new Web3(networks.bsc_test)

const snakeEggsShopContract = "0xE577ff35FBB4d564a501C3be79f83d3D60422a43"

export const snakeShopContractTest = new BSC_TEST.eth.Contract(snakeShopABI, snakeEggsShopContract)

export const snakeShopContractMain = new BSC_MAIN.eth.Contract(snakeShopABI, snakeEggsShopContract)

export const snakeShopContracts = [
  {
    BSC_TEST,
    chainId: 97,
    snakeShopContractTest,
    contractTitle: "snakeShopContractTest",
    event: "BuyEgg",
    startBlock: 14574862,
  },
  {
    BSC_MAIN,
    chainId: 56,
    snakeShopContractMain,
    contractTitle: "snakeShopContractMain",
    event: "BuyEgg",
    startBlock: 13082238,
  },
]
