//@ts-nocheck
require("dotenv").config()
import Web3 from "web3"
import { networks } from "../const/CONST"
import stakingPoolABI from "../const/abi/stakingPoolABI.json"

const BSC_MAIN = new Web3(networks.bsc_main)
const BSC_TEST = new Web3(networks.bsc_test)

const stakingPoolAddress = "0xbb2d680b83ee0c7E1d13cf418f7754E923775Fd6"

const stakingPoolMain = new BSC_MAIN.eth.Contract(stakingPoolABI, stakingPoolAddress)
const stakingPoolTest = new BSC_TEST.eth.Contract(stakingPoolABI, stakingPoolAddress)

export async function earned(snakeId, chainId) {
  let amount
  try {
    if (chainId == 56) {
      amount = await stakingPoolMain.methods.earned(snakeId).call()
    } else {
      amount = await stakingPoolTest.methods.earned(snakeId).call()
    }
  } catch (e) {
    return "snake burned"
  }
  return amount
}

// earned(6, 56).then(console.log)
