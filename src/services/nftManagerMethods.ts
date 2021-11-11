//@ts-nocheck
require("dotenv").config()
import Web3 from "web3"
import * as ethUtil from "ethereumjs-util"
import * as ethSignUtil from "eth-sig-util"
import NFTManagerABI from "../const/abi/NFTManagerABI.json"

const pk = process.env.PRIVATE_KEY_NFT_MANAGER_OWNER
const providerUrl = "https://data-seed-prebsc-1-s1.binance.org:8545/"
const web3 = new Web3(providerUrl)

const NFTManagerAddress = "0xf2a5E6313a53b72f6Aa593D2BBcD3b2202d653f3"

const NFTManager = new web3.eth.Contract(NFTManagerABI, NFTManagerAddress)

async function getSignData(address, snakeId, amount) {
  const chainId = await web3.eth.net.getId()
  const nonce = await NFTManager.methods.nonces(address).call()
  const EIP712Domain = [
    { name: "name", type: "string" },
    { name: "version", type: "string" },
    { name: "chainId", type: "uint256" },
    { name: "verifyingContract", type: "address" },
  ]

  const domain = {
    name: "NFTManager",
    version: "1",
    chainId,
    verifyingContract: NFTManagerAddress,
  }

  const UpdateStakeAmountBySign = [
    { name: "snakeId", type: "uint256" },
    { name: "amount", type: "uint256" },
    { name: "nonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ]
  //keccak256("UpdateTVLBySign(uint256 snakeId,uint256 TVL,bool value,uint256 nonce,uint256 deadline)")

  const message = {
    snakeId,
    amount,
    nonce,
    deadline: "2000000000",
  }

  const rawData = {
    types: {
      EIP712Domain,
      UpdateStakeAmountBySign,
    },
    domain,
    primaryType: "UpdateStakeAmountBySign",
    message,
  }

  //   const data = JSON.stringify(rawData)
  const key = Buffer.from(pk, "hex")
  // console.log(key)
  // console.log("rawData", rawData)
  let res = ethSignUtil.signTypedData_v4(key, { data: rawData })
  let signature = await parseSignature(res)

  let r = ethUtil.bufferToHex(signature.r)
  let s = ethUtil.bufferToHex(signature.s)
  let v = signature.v

  return {
    r,
    s,
    v,
  }
}

async function parseSignature(signature) {
  var r = signature.substring(2, 66)
  var s = signature.substring(66, 130)
  var v = signature.substring(130, 132)

  return {
    r: "0x" + r,
    s: "0x" + s,
    v: parseInt(v, 16),
  }
}

export async function getSnakeTVL(snakeId) {
  const stats = await NFTManager.methods.getSnakeStats(snakeId).call()
  return stats.TVL
}

let snakeId = "18000"

// getSnakeTVL(snakeId).then((res) => console.log(res))

// getSignData("0xfE30e0d804b3a16Be7daBCe94026e5d4B86b45d3", "18000", 10).then(
//   (res) =>
//     callBySign(
//       "0xfE30e0d804b3a16Be7daBCe94026e5d4B86b45d3",
//       "18000",
//       10,
//       res.v,
//       res.r,
//       res.s
//     ).then(console.log)
// )

//----------------------------------------------------------------
// test function
async function callBySign(address, snakeId, TVL, v, r, s) {
  const chainId = await web3.eth.net.getId()
  const tx = await NFTManager.methods.updateStakeAmountBySign(
    snakeId,
    TVL,
    "2000000000" /*deadline*/,
    v,
    r,
    s
  )
  const gas = await tx.estimateGas({ from: address })
  const gasPrice = await web3.eth.getGasPrice()
  const data = tx.encodeABI()
  const nonce = await web3.eth.getTransactionCount(address)

  const signedTx = await web3.eth.accounts.signTransaction(
    {
      to: NFTManagerAddress,
      data,
      gas,
      gasPrice,
      nonce,
      chainId,
    },
    "73ca804ddf8bf0b129a1186e5fefad86c12c19f57c6e6fc36beae838ce65505c" //pk Antona
  )

  return await web3.eth.sendSignedTransaction(signedTx.rawTransaction)
}

// getSignData("0x85b4Ce35C2e36aC6405455A3D3Ae947972864f66", "1", "10", "true").then((res) => {
//   console.log("res", res)
//   callBySign(
//     "0x85b4Ce35C2e36aC6405455A3D3Ae947972864f66",
//     "1",
//     "10",
//     "true",
//     res.v,
//     res.r,
//     res.s
//   ).then(console.log)
// })
// console.log(signParams)
// let result = await callBySign(signParams)
// console.log(result)
