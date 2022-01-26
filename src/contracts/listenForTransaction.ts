import Web3 from "web3";

const providerUrl = process.env.RPC

const web3 = new Web3(providerUrl as any)

interface Transaction {
    status: boolean
}

type ListenTransactionByHash = (hash: string, callBack: () => void) => Promise<any>;
type TransactionStat = Transaction | null;

const listenTransactionByHash: ListenTransactionByHash = async (hash, callBack) => {
    let tx;
    while(1) {
        tx = await web3.eth.getTransactionReceipt(hash);
        if(tx?.status) {
            callBack();
            return
        }
    }
    return;
};

export default listenTransactionByHash;