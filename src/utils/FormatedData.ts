// @ts-nocheck
export const formatedSnakeShopData = (res) => {
  let formattedObject = res.map((e) => {
    return {
      id: `${e.transactionHash}-${e.blockNumber}-${e.returnValues.eggId}`,
      blockNumber: e.blockNumber,
      transactionHash: e.transactionHash,
      buyer: e.returnValues.buyer,
      eggId: e.returnValues.eggId,
      typeId: e.returnValues.typeId,
      token: e.returnValues.token,
      purchaseAmount: e.returnValues.purchaseAmount / 10 ** 18,
      purchaseTime: e.returnValues.purchaseTime * 1000,
      chainId: e.chainId,
    }
  })
  return formattedObject
}

export const formatedSnakeShopAirdrop = (res) => {
  let formattedObject = res.map((e) => {
    return {
      id: `${e.transactionHash}-${e.blockNumber}-${e.returnValues.eggId}`,
      blockNumber: e.blockNumber,
      transactionHash: e.transactionHash,
      buyer: e.returnValues.receiver,
      eggId: e.returnValues.eggId,
      typeId: e.returnValues.typeId,
      purchaseTime: e.returnValues.airdropTime * 1000,
      chainId: e.chainId,
    }
  })
  return formattedObject
}
