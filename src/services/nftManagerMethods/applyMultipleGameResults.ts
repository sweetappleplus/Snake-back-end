//@ts-nocheck
require("dotenv").config()
import Web3 from "web3"
import * as ethUtil from "ethereumjs-util"
import * as ethSignUtil from "eth-sig-util"
import NFTManagerABI from "../../const/abi/nftManagerABI.json"

const pk = process.env.PRIVATE_KEY_NFT_MANAGER_OWNER

// const lowerAdminAddress= process.env.LOWER_ADMIN

const providerUrl = process.env.RPC_RESERVE

const web3 = new Web3(providerUrl)

const owner = web3.eth.accounts.privateKeyToAccount("0x" + pk)

web3.eth.accounts.wallet.add(owner)

const NFTManagerAddress = "0xb57f85cab3942b673c1aca56733bd2b311bdb994"

const NFTManager = new web3.eth.Contract(NFTManagerABI, NFTManagerAddress)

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

export async function getApplyMultipleGameResultsNonces(sender) {
  return await NFTManager.methods.applyMultipleGameResultsNonces(sender).call()
}

export async function getSignDataMultipleGameResults(
  sender,
  snakeIds,
  stakeAmounts,
  gameBalances,
  increase,
  toWallet,
  nonce
) {
  const chainId = await web3.eth.net.getId()
  // const nonce = await NFTManager.methods.applyGameResultsNonces(sender).call()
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

  const ApplyMultipleGameResultsBySign = [
    { name: "snakeIds", type: "uint[]" },
    { name: "stakeAmounts", type: "uint[]" },
    { name: "gameBalances", type: "uint[]" },
    { name: "increase", type: "bool[]" },
    { name: "toWallet", type: "bool[]" },
    { name: "sender", type: "address" },
    { name: "nonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ]

  const message = {
    snakeIds,
    stakeAmounts,
    gameBalances,
    increase,
    toWallet,
    sender,
    nonce,
    deadline: "2000000000",
  }

  const rawData = {
    types: {
      EIP712Domain,
      ApplyMultipleGameResultsBySign,
    },
    domain,
    primaryType: "ApplyMultipleGameResultsBySign",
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

  // console.log("========", { r, s, v, nonce })

  return {
    r,
    s,
    v,
    nonce,
  }
}

async function callBySignMultipleGames(address, snakeIds, TVLs, gameBalances, increase, toWallet, v, r, s) {
  const chainId = await web3.eth.net.getId()
  const tx = await NFTManager.methods.applyMultipleGameResultsBySign(
    snakeIds,
    TVLs,
    gameBalances,
    increase,
    toWallet,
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
    "4376b2663098b146f518070dd360c009673f6e94b3d738c6908c6aad594c1bca"
  )

  return await web3.eth.sendSignedTransaction(signedTx.rawTransaction)
}

// getApplyMultipleGameResultsNonces("0x85b4Ce35C2e36aC6405455A3D3Ae947972864f66").then((nonce) =>
//   getSignDataMultipleGameResults(
//     "0x85b4Ce35C2e36aC6405455A3D3Ae947972864f66",
//     ["45", "184"],
//     ["10000000000000000000", "10000000000000000000"],
//     ["30000000000000000000", "10000000000000000000"],
//     [false, false],
//     [true, false],
//     nonce
//   ).then((res) =>
//     callBySignMultipleGames(
//       "0x85b4Ce35C2e36aC6405455A3D3Ae947972864f66",
//       ["45", "184"],
//       ["10000000000000000000", "10000000000000000000"],
//       ["30000000000000000000", "10000000000000000000"],
//       [false, false],
//       [true, false],
//       res.v,
//       res.r,
//       res.s
//     ).then(console.log)
//   )
// )
