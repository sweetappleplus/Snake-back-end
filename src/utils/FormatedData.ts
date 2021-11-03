// @ts-nocheck
export const formatedSnakeShopData = (res) => {
  let formattedObject = res.map((e) => {
    let newObj = {
      blockNumber: e.blockNumber,
      transactionHash: e.transactionHash,
      snakeType: e.returnValues.snakeType,
      buyer: e.returnValues.buyer,
      token: e.returnValues.token,
      tokenAmount: e.returnValues.tokenAmount,
      snakeAmount: e.returnValues.snakeAmount,
      purchaseTime: e.returnValues.purchaseTime * 1000,
      chainId: e.chainId,
    }
    return newObj
  })
  return formattedObject
}
