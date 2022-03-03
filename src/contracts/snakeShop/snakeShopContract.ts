//@ts-nocheck
import Web3 from "web3"
import { networks } from "../../const/CONST"
import snakeShopABI from "../../const/abi/snakeEggsShopABI.json"

const BSC_MAIN = new Web3(networks.bsc_main)
const BSC_TEST = new Web3(networks.bsc_test)

const snakeEggsShopContractMain = "0x46Fa562b41C4e9c941b7b6B01C627C9feB825a3B"

const snakeEggsShopContractTest = "0x8182194D6b89bF8F7734643846B407859dAbba43"

export const snakeShopContractTest = new BSC_TEST.eth.Contract(snakeShopABI, snakeEggsShopContractTest)

export const snakeShopContractMain = new BSC_MAIN.eth.Contract(snakeShopABI, snakeEggsShopContractMain)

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
  {
    BSC_TEST,
    chainId: 97,
    snakeShopContractTest,
    contractTitle: "snakeShopAirdropTest",
    event: "AirdropEgg",
    startBlock: 15360913,
  },
  {
    BSC_MAIN,
    chainId: 56,
    snakeShopContractMain,
    contractTitle: "snakeShopAirdropMain",
    event: "AirdropEgg",
    startBlock: 15360913,
  },
]
