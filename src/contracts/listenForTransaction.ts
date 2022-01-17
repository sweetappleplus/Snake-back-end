import Web3 from "web3";

const providerUrl = process.env.RPC

const web3 = new Web3(providerUrl as any)

interface Transaction {
    status: boolean
}

type ListenTransactionByHash = (hash: string) => Promise<boolean | undefined>;
type TransactionStat = Transaction | null;

const listenTransactionByHash: ListenTransactionByHash = async (hash) => {
    let transactionStat: TransactionStat;
    while (1) {
        transactionStat =  await web3.eth.getTransactionReceipt(hash);
        if(transactionStat !== null) return transactionStat.status;
    }
};

export default listenTransactionByHash;