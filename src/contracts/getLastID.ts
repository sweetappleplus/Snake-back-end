//@ts-nocheck
import Web3 from "web3"
import p2pABI from "../const/abi/snakeP2PABI.json"

const providerUrl = process.env.RPC

const web3 = new Web3(providerUrl)

// const P2P_ADDRESS = "0xe43655390cEd85B09151F8c8f63539c2Afcf922F"
const P2P_ADDRESS = "0x08b131392c9424d520862450c9a6a6F5D104247a"

const snakeP2P = new web3.eth.Contract(p2pABI, P2P_ADDRESS)

export async function GetLastId() {
  return await snakeP2P.methods.tradeCount().call()
}
