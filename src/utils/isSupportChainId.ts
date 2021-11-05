export const isSupportChainId = (id: number) => {
  let support = [56, 97]
  if (!support.includes(id)) throw new Error("ChainId is not supported!")
}
