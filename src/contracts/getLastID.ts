//@ts-nocheck
import Web3 from "web3"
import p2pABI from "../const/abi/snakeP2PABI.json"

const providerUrl = "https://data-seed-prebsc-1-s3.binance.org:8545/"
const web3 = new Web3(providerUrl)

const P2P_ADDRESS = "0x53b0D53d2004282D60693f191eFcba05099c1160"

const snakeP2P = new web3.eth.Contract(p2pABI, P2P_ADDRESS)

export async function GetLastId() {
  return await snakeP2P.methods.tradeCount().call()
}
