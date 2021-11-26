//@ts-nocheck
import Web3 from "web3"
import p2pABI  from "../const/abi/snakeP2PABI.json"

const providerUrl = "https://data-seed-prebsc-1-s3.binance.org:8545/"
const web3 = new Web3(providerUrl)

const P2P_ADDRESS = "0xFb06D6e56d259046ec84D9054b47C417C18BbA4a"

const snakeP2P = new web3.eth.Contract(p2pABI, P2P_ADDRESS)

export async function GetLastId() {
    return await snakeP2P.methods.tradeCount().call()
}