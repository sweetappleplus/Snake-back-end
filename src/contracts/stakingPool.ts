//@ts-nocheck
require("dotenv").config()
import Web3 from "web3"
import stakingPoolABI from "../const/abi/stakingPoolABI.json"

const providerUrl = process.env.RPC

const web3 = new Web3(providerUrl)

const stakingPoolAddress = "0xbb2d680b83ee0c7E1d13cf418f7754E923775Fd6"

const stakingPool = new web3.eth.Contract(stakingPoolABI, stakingPoolAddress)

export async function earned(snakeId) {
  return await stakingPool.methods.earned(snakeId).call()
}

// earned(6).then(console.log)
